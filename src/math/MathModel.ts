import { SymbolType, SymbolGrid, GridPosition } from '../types/SymbolTypes';
import {
  SpinResult,
  TumbleResult,
  MultiplierInstance,
  WinResult,
} from '../types/GameTypes';
import { SymbolConfig, MultiplierConfig, TOTAL_SYMBOL_WEIGHT } from '../config/SymbolConfig';
import { GameConfig } from '../config/GameConfig';
import { RNG, rng } from './RNG';
import { WinCalculator } from './WinCalculator';

export class MathModel {
  private rng: RNG;
  private winCalculator: WinCalculator;

  constructor(customRng?: RNG) {
    this.rng = customRng || rng;
    this.winCalculator = new WinCalculator();
  }

  /**
   * Generate a complete spin result including all tumbles
   * This is the main entry point for game logic
   */
  public generateSpinResult(bet: number, isFreeSpin = false): SpinResult {
    // Generate initial grid
    const initialGrid = this.generateGrid();
    const gridCopy = this.copyGrid(initialGrid);

    const tumbles: TumbleResult[] = [];
    let totalWin = 0;
    let tumbleIndex = 0;
    let currentGrid = gridCopy;
    let accumulatedMultiplier = isFreeSpin ? 1 : 0;

    // Process tumbles until no more wins
    while (tumbleIndex < GameConfig.LIMITS.MAX_TUMBLES_PER_SPIN) {
      const wins = this.winCalculator.evaluateWins(currentGrid, bet);

      if (wins.length === 0) {
        break;
      }

      // Generate multipliers for this tumble
      const multipliers = this.generateMultipliers(tumbleIndex, isFreeSpin);

      // Calculate multiplier sum for this tumble
      const tumbleMultiplierSum = multipliers.reduce((sum, m) => sum + m.value, 0);

      // In free spins, multipliers accumulate
      if (isFreeSpin) {
        accumulatedMultiplier += tumbleMultiplierSum;
      }

      // Apply multiplier to wins
      const effectiveMultiplier = isFreeSpin
        ? accumulatedMultiplier
        : tumbleMultiplierSum > 0
        ? tumbleMultiplierSum
        : 1;

      const winsWithMultiplier = this.winCalculator.applyMultiplier(wins, effectiveMultiplier);

      // Calculate tumble win
      const tumbleWin = this.winCalculator.calculateTotalWin(winsWithMultiplier);
      totalWin += tumbleWin;

      // Get winning positions
      const removedPositions = this.winCalculator.getWinningPositions(wins);
      const gridBefore = this.copyGrid(currentGrid);

      // Process tumble (remove winning symbols and drop new ones)
      const { newGrid, newSymbols } = this.processTumble(currentGrid, removedPositions);
      currentGrid = newGrid;

      tumbles.push({
        tumbleIndex,
        wins: winsWithMultiplier,
        multipliers,
        gridBefore,
        gridAfter: this.copyGrid(currentGrid),
        removedPositions,
        newSymbols,
        tumbleWin,
      });

      tumbleIndex++;
    }

    // Check for scatter count (for free spins trigger)
    const scatterCount = this.winCalculator.countScatters(initialGrid);
    const triggeredFreeSpins = scatterCount >= GameConfig.FREE_SPINS.TRIGGER_COUNT;
    const freeSpinsAwarded = triggeredFreeSpins
      ? this.winCalculator.getFreeSpinsAwarded(scatterCount)
      : 0;

    // Add scatter win if applicable
    if (triggeredFreeSpins && !isFreeSpin) {
      const scatterMultiplier = this.winCalculator.getScatterWinMultiplier(scatterCount);
      if (scatterMultiplier > 0) {
        totalWin += Math.round(scatterMultiplier * bet);
      }
    }

    // Apply max win cap
    const maxWin = bet * GameConfig.LIMITS.MAX_WIN_MULTIPLIER;
    totalWin = Math.min(totalWin, maxWin);

    return {
      initialGrid,
      tumbles,
      totalWin,
      tumbleCount: tumbles.length,
      scatterCount,
      triggeredFreeSpins,
      freeSpinsAwarded,
    };
  }

  /**
   * Generate a random grid of symbols
   */
  public generateGrid(): SymbolGrid {
    const grid: SymbolGrid = [];

    for (let row = 0; row < GameConfig.GRID.ROWS; row++) {
      grid[row] = [];
      for (let col = 0; col < GameConfig.GRID.COLS; col++) {
        grid[row][col] = this.generateRandomSymbol();
      }
    }

    return grid;
  }

  /**
   * Generate a single random symbol based on weights
   */
  public generateRandomSymbol(): SymbolType {
    const random = this.rng.random() * TOTAL_SYMBOL_WEIGHT;
    let cumulative = 0;

    for (const type of Object.values(SymbolType)) {
      cumulative += SymbolConfig[type].weight;
      if (random < cumulative) {
        return type;
      }
    }

    // Fallback (should not happen)
    return SymbolType.BLUE_GEM;
  }

  /**
   * Generate multipliers for a tumble
   */
  private generateMultipliers(
    tumbleIndex: number,
    isFreeSpin: boolean
  ): MultiplierInstance[] {
    const multipliers: MultiplierInstance[] = [];
    const chance = isFreeSpin
      ? MultiplierConfig.FREE_SPINS_CHANCE
      : MultiplierConfig.BASE_GAME_CHANCE;

    for (let row = 0; row < GameConfig.GRID.ROWS; row++) {
      for (let col = 0; col < GameConfig.GRID.COLS; col++) {
        if (this.rng.chance(chance)) {
          const value = this.selectMultiplierValue();
          multipliers.push({
            position: { row, col },
            value,
            tumbleIndex,
          });
        }
      }
    }

    // Cap multipliers per tumble
    if (multipliers.length > GameConfig.LIMITS.MAX_MULTIPLIERS_PER_TUMBLE) {
      // Shuffle and take first N
      const shuffled = this.rng.shuffle(multipliers);
      return shuffled.slice(0, GameConfig.LIMITS.MAX_MULTIPLIERS_PER_TUMBLE);
    }

    return multipliers;
  }

  /**
   * Select a multiplier value based on weights
   */
  private selectMultiplierValue(): number {
    const totalWeight = MultiplierConfig.TOTAL_WEIGHT;
    const random = this.rng.random() * totalWeight;
    let cumulative = 0;

    for (const entry of MultiplierConfig.VALUES) {
      cumulative += entry.weight;
      if (random < cumulative) {
        return entry.value;
      }
    }

    return 2; // Fallback
  }

  /**
   * Process tumble: remove winning symbols and drop new ones
   */
  private processTumble(
    grid: SymbolGrid,
    removedPositions: GridPosition[]
  ): {
    newGrid: SymbolGrid;
    newSymbols: Array<{ row: number; col: number; symbol: SymbolType }>;
  } {
    const newGrid = this.copyGrid(grid);
    const newSymbols: Array<{ row: number; col: number; symbol: SymbolType }> = [];

    // Mark removed positions
    const removedSet = new Set(removedPositions.map((p) => `${p.row},${p.col}`));

    // Process each column
    for (let col = 0; col < GameConfig.GRID.COLS; col++) {
      // Collect non-removed symbols in this column (from bottom to top)
      const remainingSymbols: SymbolType[] = [];
      for (let row = GameConfig.GRID.ROWS - 1; row >= 0; row--) {
        if (!removedSet.has(`${row},${col}`)) {
          remainingSymbols.push(newGrid[row][col]);
        }
      }

      // Fill column from bottom with remaining symbols
      let writeRow = GameConfig.GRID.ROWS - 1;
      for (const symbol of remainingSymbols) {
        newGrid[writeRow][col] = symbol;
        writeRow--;
      }

      // Fill remaining rows with new random symbols
      while (writeRow >= 0) {
        const newSymbol = this.generateRandomSymbol();
        newGrid[writeRow][col] = newSymbol;
        newSymbols.push({
          row: writeRow,
          col,
          symbol: newSymbol,
        });
        writeRow--;
      }
    }

    return { newGrid, newSymbols };
  }

  /**
   * Create a deep copy of a grid
   */
  public copyGrid(grid: SymbolGrid): SymbolGrid {
    return grid.map((row) => [...row]);
  }

  /**
   * Get the WinCalculator instance
   */
  public getWinCalculator(): WinCalculator {
    return this.winCalculator;
  }

  /**
   * Set a new RNG (useful for testing)
   */
  public setRNG(newRng: RNG): void {
    this.rng = newRng;
  }
}
