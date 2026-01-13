import { SymbolType, SymbolGrid, GridPosition } from '../types/SymbolTypes';
import { WinResult } from '../types/GameTypes';
import { SymbolConfig } from '../config/SymbolConfig';
import { GameConfig } from '../config/GameConfig';

export class WinCalculator {
  /**
   * Evaluate all wins on a grid using scatter pays system
   * Scatter pays means counting symbols anywhere on the grid
   */
  public evaluateWins(grid: SymbolGrid, bet: number): WinResult[] {
    const wins: WinResult[] = [];

    // Count occurrences of each symbol type
    const symbolCounts = this.countSymbols(grid);

    // Check each symbol type for wins
    for (const [symbolType, positions] of symbolCounts) {
      const config = SymbolConfig[symbolType];
      const count = positions.length;

      // Check if count meets minimum requirement
      if (count >= config.minCount) {
        // Find the appropriate payout tier
        const payout = this.getPayoutForCount(symbolType, count);

        if (payout > 0) {
          // Calculate win in cents (integer math to avoid floating point errors)
          const baseWinCents = Math.round(payout * bet);

          wins.push({
            symbol: symbolType,
            positions,
            count,
            baseWin: baseWinCents,
            multiplier: 1,
            totalWin: baseWinCents,
          });
        }
      }
    }

    return wins;
  }

  /**
   * Count all symbols on the grid and their positions
   */
  private countSymbols(grid: SymbolGrid): Map<SymbolType, GridPosition[]> {
    const counts = new Map<SymbolType, GridPosition[]>();

    for (let row = 0; row < GameConfig.GRID.ROWS; row++) {
      for (let col = 0; col < GameConfig.GRID.COLS; col++) {
        const symbol = grid[row][col];
        if (!counts.has(symbol)) {
          counts.set(symbol, []);
        }
        counts.get(symbol)!.push({ row, col });
      }
    }

    return counts;
  }

  /**
   * Get payout multiplier for a symbol count
   */
  private getPayoutForCount(symbol: SymbolType, count: number): number {
    const config = SymbolConfig[symbol];
    const payouts = config.payouts;

    // Find the highest payout tier that applies
    const tiers = Object.keys(payouts)
      .map(Number)
      .sort((a, b) => b - a);

    for (const tier of tiers) {
      if (count >= tier) {
        return payouts[tier];
      }
    }

    return 0;
  }

  /**
   * Get all winning positions from a set of wins
   */
  public getWinningPositions(wins: WinResult[]): GridPosition[] {
    const positionSet = new Set<string>();
    const positions: GridPosition[] = [];

    for (const win of wins) {
      for (const pos of win.positions) {
        const key = `${pos.row},${pos.col}`;
        if (!positionSet.has(key)) {
          positionSet.add(key);
          positions.push(pos);
        }
      }
    }

    return positions;
  }

  /**
   * Calculate total win from array of wins
   */
  public calculateTotalWin(wins: WinResult[]): number {
    return wins.reduce((total, win) => total + win.totalWin, 0);
  }

  /**
   * Apply multiplier to wins
   */
  public applyMultiplier(wins: WinResult[], multiplier: number): WinResult[] {
    return wins.map((win) => ({
      ...win,
      multiplier: multiplier,
      totalWin: win.baseWin * multiplier,
    }));
  }

  /**
   * Count scatter symbols on grid
   */
  public countScatters(grid: SymbolGrid): number {
    let count = 0;
    for (let row = 0; row < GameConfig.GRID.ROWS; row++) {
      for (let col = 0; col < GameConfig.GRID.COLS; col++) {
        if (grid[row][col] === SymbolType.SCATTER) {
          count++;
        }
      }
    }
    return count;
  }

  /**
   * Get scatter positions on grid
   */
  public getScatterPositions(grid: SymbolGrid): GridPosition[] {
    const positions: GridPosition[] = [];
    for (let row = 0; row < GameConfig.GRID.ROWS; row++) {
      for (let col = 0; col < GameConfig.GRID.COLS; col++) {
        if (grid[row][col] === SymbolType.SCATTER) {
          positions.push({ row, col });
        }
      }
    }
    return positions;
  }

  /**
   * Check if free spins should be triggered
   */
  public shouldTriggerFreeSpins(grid: SymbolGrid): boolean {
    return this.countScatters(grid) >= GameConfig.FREE_SPINS.TRIGGER_COUNT;
  }

  /**
   * Get number of free spins to award based on scatter count
   */
  public getFreeSpinsAwarded(scatterCount: number): number {
    const awards = GameConfig.FREE_SPINS.SPINS_AWARDED as Record<number, number>;
    return awards[Math.min(scatterCount, 6)] || 0;
  }

  /**
   * Get scatter win multiplier based on count
   */
  public getScatterWinMultiplier(scatterCount: number): number {
    const multipliers = GameConfig.FREE_SPINS.SCATTER_WIN_MULTIPLIER as Record<number, number>;
    return multipliers[Math.min(scatterCount, 6)] || 0;
  }
}
