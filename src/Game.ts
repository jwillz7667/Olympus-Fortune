import * as PIXI from 'pixi.js';
import { Application } from './core/Application';
import { eventBus } from './core/EventEmitter';
import { Grid } from './components/Grid';
import { UIManager } from './ui/UIManager';
import { MathModel } from './math/MathModel';
import { GameStateMachine } from './state/GameStateMachine';
import { PlayerStateManager } from './state/PlayerState';
import { AnimationController } from './animations/AnimationController';
import { ParticleManager } from './effects/ParticleManager';
import { AudioManager } from './audio/AudioManager';
import { GameConfig } from './config/GameConfig';
import { SoundId } from './config/AudioConfig';
import { GameState, SpinResult, WinTier, WIN_TIER_THRESHOLDS } from './types/GameTypes';
import { GameEvent, StateChangedPayload } from './types/EventTypes';

export class Game {
  private app: Application;
  private grid: Grid;
  private ui: UIManager;
  private mathModel: MathModel;
  private stateMachine: GameStateMachine;
  private playerState: PlayerStateManager;
  private animationController: AnimationController;
  private particleManager: ParticleManager;
  private audioManager: AudioManager;

  private backgroundContainer: PIXI.Container;
  private gameContainer: PIXI.Container;
  private effectsContainer: PIXI.Container;
  private uiContainer: PIXI.Container;

  private currentSpinResult: SpinResult | null = null;

  constructor() {
    this.app = Application.getInstance();

    // Create layer containers
    this.backgroundContainer = new PIXI.Container();
    this.gameContainer = new PIXI.Container();
    this.effectsContainer = new PIXI.Container();
    this.uiContainer = new PIXI.Container();

    // Initialize components
    this.grid = new Grid();
    this.ui = new UIManager();
    this.mathModel = new MathModel();
    this.stateMachine = new GameStateMachine();
    this.playerState = new PlayerStateManager();
    this.animationController = new AnimationController(this.grid);
    this.particleManager = new ParticleManager();
    this.audioManager = AudioManager.getInstance();
  }

  public async initialize(): Promise<void> {
    // Initialize audio
    await this.audioManager.initialize();
    this.audioManager.unlock();

    // Set up render layers
    this.app.addChild(this.backgroundContainer);
    this.app.addChild(this.gameContainer);
    this.app.addChild(this.effectsContainer);
    this.app.addChild(this.uiContainer);

    // Add components to layers
    this.gameContainer.addChild(this.grid);
    this.effectsContainer.addChild(this.particleManager);
    this.uiContainer.addChild(this.ui);

    // Draw background
    this.drawBackground();

    // Set up event handlers
    this.setupEventHandlers();

    // Initialize UI
    this.ui.setBalance(this.playerState.getBalance());
    this.ui.setBet(this.playerState.getCurrentBet());

    // Generate initial grid
    const initialGrid = this.mathModel.generateGrid();
    this.grid.setGrid(initialGrid);

    // Set up render loop for particles
    this.app.ticker.add(this.update, this);

    // Emit game ready
    eventBus.emit(GameEvent.GAME_READY);

    console.log('Olympus Fortune initialized!');
  }

  private drawBackground(): void {
    const bg = new PIXI.Graphics();

    // Gradient-like background using multiple rectangles
    const colors = [0x1a1a2e, 0x16213e, 0x0f3460];

    for (let i = 0; i < 3; i++) {
      bg.beginFill(colors[i]);
      bg.drawRect(
        0,
        (GameConfig.DESIGN_HEIGHT / 3) * i,
        GameConfig.DESIGN_WIDTH,
        GameConfig.DESIGN_HEIGHT / 3 + 10
      );
      bg.endFill();
    }

    // Decorative elements
    // Top glow
    bg.beginFill(0xffd700, 0.05);
    bg.drawEllipse(
      GameConfig.DESIGN_WIDTH / 2,
      0,
      GameConfig.DESIGN_WIDTH / 2,
      200
    );
    bg.endFill();

    // Title area
    const titleBg = new PIXI.Graphics();
    titleBg.beginFill(0x0a0a1a, 0.8);
    titleBg.drawRoundedRect(
      GameConfig.DESIGN_WIDTH / 2 - 250,
      20,
      500,
      60,
      10
    );
    titleBg.endFill();
    titleBg.lineStyle(2, 0xffd700, 0.5);
    titleBg.drawRoundedRect(
      GameConfig.DESIGN_WIDTH / 2 - 250,
      20,
      500,
      60,
      10
    );

    // Title text
    const title = new PIXI.Text('OLYMPUS FORTUNE', {
      fontSize: 36,
      fontWeight: 'bold',
      fill: [0xffd700, 0xffaa00],
      letterSpacing: 4,
    });
    title.anchor.set(0.5);
    title.x = GameConfig.DESIGN_WIDTH / 2;
    title.y = 50;

    this.backgroundContainer.addChild(bg);
    this.backgroundContainer.addChild(titleBg);
    this.backgroundContainer.addChild(title);
  }

  private setupEventHandlers(): void {
    // UI callbacks
    this.ui.onSpinRequested = () => this.onSpinRequested();
    this.ui.onBetChanged = (bet) => this.onBetChanged(bet);

    // State change handler
    eventBus.on<StateChangedPayload>(GameEvent.STATE_CHANGED, (payload) => {
      console.log(`State: ${payload.previousState} -> ${payload.newState}`);
    });
  }

  private onSpinRequested(): void {
    if (!this.stateMachine.canSpin()) {
      console.log('Cannot spin in current state');
      return;
    }

    if (!this.playerState.canAffordBet()) {
      this.audioManager.play(SoundId.ERROR);
      console.log('Insufficient balance');
      return;
    }

    this.startSpin();
  }

  private onBetChanged(bet: number): void {
    if (!this.stateMachine.canChangeBet()) {
      return;
    }

    this.playerState.setCurrentBet(bet);
    this.audioManager.play(SoundId.BET_CHANGE);
  }

  private async startSpin(): Promise<void> {
    const bet = this.playerState.getCurrentBet();

    // Deduct bet
    this.playerState.deductBalance(bet);
    this.playerState.addToTotalBet(bet);
    this.ui.setBalance(this.playerState.getBalance(), true);

    // Update UI state
    this.ui.setSpinningState();

    // Transition state
    this.stateMachine.transitionTo(GameState.SPINNING);

    // Play spin sound
    this.audioManager.play(SoundId.SPIN_START);

    // Generate spin result (pre-calculated)
    this.currentSpinResult = this.mathModel.generateSpinResult(
      bet,
      this.playerState.isInFreeSpins()
    );

    console.log('Spin result:', {
      totalWin: this.currentSpinResult.totalWin,
      tumbles: this.currentSpinResult.tumbleCount,
      freeSpins: this.currentSpinResult.triggeredFreeSpins,
    });

    // Play animations
    this.stateMachine.transitionTo(GameState.STOPPING);

    await this.animationController.playSpinAnimation(this.currentSpinResult);

    // Process result
    await this.processSpinResult(this.currentSpinResult);
  }

  private async processSpinResult(result: SpinResult): Promise<void> {
    const bet = this.playerState.getCurrentBet();

    // Handle wins
    if (result.totalWin > 0) {
      this.stateMachine.transitionTo(GameState.SHOWING_WINS);

      // Show win in UI
      this.ui.showWin(result.totalWin, bet);

      // Add to balance
      this.playerState.addBalance(result.totalWin);
      this.playerState.addToTotalWon(result.totalWin);
      this.ui.setBalance(this.playerState.getBalance(), true);

      // Play win sound based on tier
      this.playWinSound(result.totalWin, bet);

      // Particle effects for wins
      if (result.totalWin >= bet * 5) {
        const gridDims = this.grid.getGridDimensions();
        this.particleManager.winCelebration(
          gridDims.startX + gridDims.width / 2,
          gridDims.startY + gridDims.height / 2
        );
      }

      // Check for big win popup
      if (result.totalWin >= bet * WIN_TIER_THRESHOLDS[WinTier.BIG]) {
        this.stateMachine.transitionTo(GameState.BIG_WIN);
        await this.ui.showBigWin(result.totalWin, bet);
      }

      // Small delay to show final win
      await this.delay(500);
    }

    // Handle free spins trigger
    if (result.triggeredFreeSpins && !this.playerState.isInFreeSpins()) {
      await this.startFreeSpins(result.freeSpinsAwarded, result.scatterCount);
      return;
    }

    // Check if we're in free spins
    if (this.playerState.isInFreeSpins()) {
      // Handle retrigger
      if (result.triggeredFreeSpins) {
        const retriggerSpins = GameConfig.FREE_SPINS.RETRIGGER_SPINS[
          Math.min(result.scatterCount, 6) as 4 | 5 | 6
        ] || 0;
        this.playerState.addFreeSpins(retriggerSpins);
        this.ui.addFreeSpins(retriggerSpins);
        this.audioManager.play(SoundId.RETRIGGER);
      }

      // Add to free spins win
      this.playerState.addToFreeSpinsWin(result.totalWin);

      // Update multiplier from tumbles
      result.tumbles.forEach((tumble) => {
        tumble.multipliers.forEach((mult) => {
          this.playerState.addToAccumulatedMultiplier(mult.value);
          this.ui.addToFreeSpinsMultiplier(mult.value);
        });
      });

      // Use a free spin
      this.playerState.useFreeSpinTurn();
      this.ui.setFreeSpinsRemaining(this.playerState.getFreeSpinsState().spinsRemaining);

      // Continue free spins or end
      if (this.playerState.hasRemainingFreeSpins()) {
        await this.delay(GameConfig.TIMING.FREE_SPIN_DELAY);
        this.continueFreeSpins();
        return;
      } else {
        await this.endFreeSpins();
        return;
      }
    }

    // Return to idle
    this.completeSpinCycle();
  }

  private async startFreeSpins(spinsAwarded: number, _scatterCount: number): Promise<void> {
    this.stateMachine.transitionTo(GameState.FREE_SPINS_INTRO);

    // Play trigger sound
    this.audioManager.play(SoundId.FREE_SPINS_TRIGGER);

    // Highlight scatters
    const scatterPositions = this.mathModel
      .getWinCalculator()
      .getScatterPositions(this.grid.getCurrentGrid());
    await this.animationController.playFreeSpinsIntro(scatterPositions);

    // Initialize free spins state
    this.playerState.startFreeSpins(spinsAwarded);

    // Show free spins UI
    this.ui.showFreeSpins(spinsAwarded);
    this.ui.setFreeSpinsState();

    // Start free spins
    this.stateMachine.transitionTo(GameState.FREE_SPINS);
    await this.delay(500);
    this.continueFreeSpins();
  }

  private async continueFreeSpins(): Promise<void> {
    if (!this.playerState.hasRemainingFreeSpins()) {
      await this.endFreeSpins();
      return;
    }

    this.audioManager.play(SoundId.FREE_SPIN_START);

    // Generate free spin result
    const bet = this.playerState.getCurrentBet();
    this.currentSpinResult = this.mathModel.generateSpinResult(bet, true);

    // Play animations
    await this.animationController.playSpinAnimation(this.currentSpinResult);

    // Process result
    await this.processSpinResult(this.currentSpinResult);
  }

  private async endFreeSpins(): Promise<void> {
    this.stateMachine.transitionTo(GameState.FREE_SPINS_OUTRO);

    const freeSpinsState = this.playerState.getFreeSpinsState();
    const totalWin = freeSpinsState.totalWinDuringFeature;
    const bet = this.playerState.getCurrentBet();

    // Show total win from free spins
    if (totalWin > 0) {
      // Big celebration
      if (totalWin >= bet * WIN_TIER_THRESHOLDS[WinTier.BIG]) {
        this.stateMachine.transitionTo(GameState.BIG_WIN);
        await this.ui.showBigWin(totalWin, bet);
      }
    }

    await this.animationController.playFreeSpinsOutro();

    // End free spins state
    this.playerState.endFreeSpins();
    this.ui.hideFreeSpins();

    // Return to idle
    this.completeSpinCycle();
  }

  private completeSpinCycle(): void {
    this.stateMachine.forceState(GameState.IDLE);
    this.ui.setIdleState();
    this.currentSpinResult = null;

    // Hide win display after a moment
    setTimeout(() => {
      if (this.stateMachine.isIdle()) {
        this.ui.hideWin();
      }
    }, 2000);
  }

  private playWinSound(amount: number, bet: number): void {
    const multiplier = amount / bet;

    if (multiplier >= WIN_TIER_THRESHOLDS[WinTier.LEGENDARY]) {
      this.audioManager.play(SoundId.WIN_LEGENDARY);
    } else if (multiplier >= WIN_TIER_THRESHOLDS[WinTier.EPIC]) {
      this.audioManager.play(SoundId.WIN_EPIC);
    } else if (multiplier >= WIN_TIER_THRESHOLDS[WinTier.MEGA]) {
      this.audioManager.play(SoundId.WIN_MEGA);
    } else if (multiplier >= WIN_TIER_THRESHOLDS[WinTier.BIG]) {
      this.audioManager.play(SoundId.WIN_BIG);
    } else if (multiplier >= WIN_TIER_THRESHOLDS[WinTier.MEDIUM]) {
      this.audioManager.play(SoundId.WIN_MEDIUM);
    } else {
      this.audioManager.play(SoundId.WIN_SMALL);
    }
  }

  private update(deltaTime: number): void {
    // Update particles
    this.particleManager.update(deltaTime);
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  public getPlayerState(): PlayerStateManager {
    return this.playerState;
  }

  public getStateMachine(): GameStateMachine {
    return this.stateMachine;
  }

  public getMathModel(): MathModel {
    return this.mathModel;
  }

  public destroy(): void {
    this.app.ticker.remove(this.update, this);
    this.animationController.destroy();
    this.particleManager.destroy();
    this.grid.destroy();
    this.ui.destroy();
    this.audioManager.destroy();
  }
}
