import gsap from 'gsap';
import { Grid } from '../components/Grid';
import { Symbol } from '../components/Symbol';
import { SymbolAnimations } from './SymbolAnimations';
import { GridPosition, SymbolType, SymbolGrid } from '../types/SymbolTypes';
import { TumbleResult, SpinResult } from '../types/GameTypes';
import { GameConfig } from '../config/GameConfig';
import { eventBus } from '../core/EventEmitter';
import { GameEvent } from '../types/EventTypes';

export class AnimationController {
  private grid: Grid;
  private activeTimelines: gsap.core.Timeline[] = [];
  private isAnimating = false;

  constructor(grid: Grid) {
    this.grid = grid;
  }

  public get animating(): boolean {
    return this.isAnimating;
  }

  /**
   * Play the complete spin animation sequence
   */
  public async playSpinAnimation(result: SpinResult): Promise<void> {
    this.isAnimating = true;

    try {
      // Phase 1: Spin start - blur all symbols
      await this.playSpinStart();

      // Phase 2: Reveal new symbols
      await this.playSpinReveal(result.initialGrid);

      // Phase 3: Process each tumble
      for (let i = 0; i < result.tumbles.length; i++) {
        const tumble = result.tumbles[i];

        // Show wins
        await this.playWinHighlight(tumble.wins.flatMap((w) => w.positions));

        // Apply multipliers visually if any
        if (tumble.multipliers.length > 0) {
          await this.playMultiplierAnimation(tumble.multipliers);
        }

        // Remove winning symbols
        await this.playTumbleRemove(tumble.removedPositions);

        // Drop remaining and new symbols
        await this.playTumbleDrop(tumble);

        // Small pause between tumbles
        if (i < result.tumbles.length - 1) {
          await this.delay(200);
        }
      }

      // Clear any remaining win highlights
      this.grid.clearWinningState();
    } finally {
      this.isAnimating = false;
    }
  }

  /**
   * Play spin start animation (blur effect)
   */
  private async playSpinStart(): Promise<void> {
    return new Promise((resolve) => {
      const symbols = this.grid.getAllSymbols();
      const timeline = gsap.timeline({
        onComplete: () => {
          this.removeTimeline(timeline);
          resolve();
        },
      });

      // Blur and rapid texture change effect
      symbols.forEach((symbol) => {
        timeline.add(SymbolAnimations.spin(symbol), 0);
      });

      this.activeTimelines.push(timeline);
      eventBus.emit(GameEvent.SPIN_STARTED, {});
    });
  }

  /**
   * Play spin reveal animation (show final symbols)
   */
  private async playSpinReveal(grid: SymbolGrid): Promise<void> {
    return new Promise((resolve) => {
      // Update grid with new symbols
      this.grid.setGrid(grid);

      const timeline = gsap.timeline({
        onComplete: () => {
          this.removeTimeline(timeline);
          eventBus.emit(GameEvent.ALL_REELS_STOPPED);
          resolve();
        },
      });

      // Animate each column stopping with stagger
      for (let col = 0; col < GameConfig.GRID.COLS; col++) {
        const colDelay = col * (GameConfig.TIMING.REEL_STOP_INTERVAL / 1000);

        for (let row = 0; row < GameConfig.GRID.ROWS; row++) {
          const symbol = this.grid.getSymbolAt(row, col);
          if (symbol) {
            timeline.add(SymbolAnimations.stop(symbol), colDelay);
          }
        }

        // Emit reel stopped event
        timeline.call(
          () => {
            eventBus.emit(GameEvent.REEL_STOPPED, { column: col, symbols: grid.map((r) => r[col]) });
          },
          [],
          colDelay + 0.1
        );
      }

      this.activeTimelines.push(timeline);
    });
  }

  /**
   * Play win highlight animation
   */
  private async playWinHighlight(positions: GridPosition[]): Promise<void> {
    if (positions.length === 0) return;

    return new Promise((resolve) => {
      this.grid.setWinningPositions(positions);

      const symbols = positions
        .map((pos) => this.grid.getSymbolAt(pos.row, pos.col))
        .filter((s): s is Symbol => s !== undefined);

      const timeline = gsap.timeline({
        onComplete: () => {
          this.removeTimeline(timeline);
          resolve();
        },
      });

      // Play win animations
      symbols.forEach((symbol, index) => {
        const winTimeline = SymbolAnimations.win(symbol);
        timeline.add(winTimeline, index * 0.05);
      });

      // Hold for display duration
      timeline.to({}, { duration: GameConfig.TIMING.WIN_HIGHLIGHT_DURATION / 1000 });

      // Stop win animations
      timeline.call(() => {
        symbols.forEach((symbol) => SymbolAnimations.stopWin(symbol));
      });

      this.activeTimelines.push(timeline);
      eventBus.emit(GameEvent.WIN_SHOWING);
    });
  }

  /**
   * Play multiplier reveal animation
   */
  private async playMultiplierAnimation(
    multipliers: Array<{ position: GridPosition; value: number }>
  ): Promise<void> {
    if (multipliers.length === 0) return;

    return new Promise((resolve) => {
      const timeline = gsap.timeline({
        onComplete: () => {
          this.removeTimeline(timeline);
          resolve();
        },
      });

      multipliers.forEach((mult, index) => {
        const symbol = this.grid.getSymbolAt(mult.position.row, mult.position.col);
        if (symbol) {
          symbol.setMultiplier(mult.value);
          timeline.add(SymbolAnimations.attachMultiplier(symbol), index * 0.1);
        }

        timeline.call(
          () => {
            eventBus.emit(GameEvent.MULTIPLIER_LANDED, {
              position: mult.position,
              value: mult.value,
              totalMultiplier: mult.value,
            });
          },
          [],
          index * 0.1
        );
      });

      this.activeTimelines.push(timeline);
    });
  }

  /**
   * Play tumble remove animation
   */
  private async playTumbleRemove(positions: GridPosition[]): Promise<void> {
    if (positions.length === 0) return;

    return new Promise((resolve) => {
      const symbols = this.grid.removeSymbolsAt(positions);

      const timeline = gsap.timeline({
        onComplete: () => {
          // Release symbols back to pool
          this.grid.releaseSymbols(symbols);
          this.removeTimeline(timeline);
          resolve();
        },
      });

      timeline.add(SymbolAnimations.batchRemove(symbols), 0);

      this.activeTimelines.push(timeline);
      eventBus.emit(GameEvent.TUMBLE_REMOVING, { positions });
    });
  }

  /**
   * Play tumble drop animation
   */
  private async playTumbleDrop(tumble: TumbleResult): Promise<void> {
    return new Promise((resolve) => {
      const timeline = gsap.timeline({
        onComplete: () => {
          this.removeTimeline(timeline);
          resolve();
        },
      });

      const gridDims = this.grid.getGridDimensions();

      // Calculate drop distances for each column
      for (let col = 0; col < GameConfig.GRID.COLS; col++) {
        const colDelay = col * (GameConfig.TIMING.TUMBLE_DROP_STAGGER / 1000);

        // Get new symbols for this column
        const newSymbolsInCol = tumble.newSymbols.filter((s) => s.col === col);

        newSymbolsInCol.forEach((newSymbol, index) => {
          const symbol = this.grid.addNewSymbol(
            newSymbol.row,
            newSymbol.col,
            newSymbol.symbol,
            gridDims.startY - (index + 1) * (GameConfig.GRID.SYMBOL_HEIGHT + GameConfig.GRID.SPACING)
          );

          const targetPos = Symbol.calculatePixelPosition(newSymbol.row, newSymbol.col);

          timeline.add(
            SymbolAnimations.land(symbol, targetPos.y, colDelay + index * 0.02),
            0
          );
        });
      }

      this.activeTimelines.push(timeline);
      eventBus.emit(GameEvent.TUMBLE_DROPPING, {});
    });
  }

  /**
   * Play free spins intro animation
   */
  public async playFreeSpinsIntro(scatterPositions: GridPosition[]): Promise<void> {
    return new Promise((resolve) => {
      const timeline = gsap.timeline({
        onComplete: () => {
          this.removeTimeline(timeline);
          resolve();
        },
      });

      // Highlight scatters dramatically
      scatterPositions.forEach((pos, index) => {
        const symbol = this.grid.getSymbolAt(pos.row, pos.col);
        if (symbol) {
          timeline.add(SymbolAnimations.scatterLand(symbol), index * 0.1);
        }
      });

      // Hold for dramatic effect
      timeline.to({}, { duration: 1 });

      this.activeTimelines.push(timeline);
    });
  }

  /**
   * Play free spins outro animation
   */
  public async playFreeSpinsOutro(): Promise<void> {
    return new Promise((resolve) => {
      const timeline = gsap.timeline({
        onComplete: () => {
          this.removeTimeline(timeline);
          resolve();
        },
      });

      // Fade effect
      timeline.to(this.grid, {
        alpha: 0.5,
        duration: 0.3,
        yoyo: true,
        repeat: 1,
      });

      this.activeTimelines.push(timeline);
    });
  }

  /**
   * Skip all current animations
   */
  public skipAnimations(): void {
    this.activeTimelines.forEach((timeline) => {
      timeline.progress(1);
    });
    this.activeTimelines = [];
    this.isAnimating = false;
  }

  /**
   * Stop all animations
   */
  public stopAnimations(): void {
    this.activeTimelines.forEach((timeline) => {
      timeline.kill();
    });
    this.activeTimelines = [];
    this.isAnimating = false;
  }

  private removeTimeline(timeline: gsap.core.Timeline): void {
    const index = this.activeTimelines.indexOf(timeline);
    if (index > -1) {
      this.activeTimelines.splice(index, 1);
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  public destroy(): void {
    this.stopAnimations();
  }
}
