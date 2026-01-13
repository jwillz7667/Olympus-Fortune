import { MathModel } from './MathModel';
import { RNG } from './RNG';
import { GameConfig } from '../config/GameConfig';

export interface SimulationResult {
  totalSpins: number;
  totalBet: number;
  totalWon: number;
  rtp: number;
  hitRate: number;
  averageWin: number;
  maxWin: number;
  freeSpinsTriggers: number;
  freeSpinTriggerRate: number;
  averageTumbles: number;
  rtpBreakdown: {
    baseGame: number;
    freeSpins: number;
  };
  winDistribution: Record<string, number>;
}

export interface SimulationOptions {
  spins: number;
  bet: number;
  seed?: number;
  progressCallback?: (progress: number) => void;
  batchSize?: number;
}

export class Simulation {
  private mathModel: MathModel;
  private rng: RNG;

  constructor(seed?: number) {
    this.rng = new RNG(seed);
    this.mathModel = new MathModel(this.rng);
  }

  /**
   * Run a full RTP simulation
   */
  public async run(options: SimulationOptions): Promise<SimulationResult> {
    const {
      spins,
      bet,
      progressCallback,
      batchSize = 10000,
    } = options;

    let totalBet = 0;
    let totalWon = 0;
    let wins = 0;
    let maxWin = 0;
    let totalTumbles = 0;
    let freeSpinsTriggers = 0;
    let baseGameWin = 0;
    let freeSpinsWin = 0;

    const winDistribution: Record<string, number> = {
      '0': 0,
      '0.01-1': 0,
      '1-5': 0,
      '5-15': 0,
      '15-50': 0,
      '50-100': 0,
      '100+': 0,
    };

    for (let i = 0; i < spins; i++) {
      totalBet += bet;

      // Generate base game spin
      const result = this.mathModel.generateSpinResult(bet, false);
      let spinWin = result.totalWin;
      baseGameWin += result.totalWin;
      totalTumbles += result.tumbleCount;

      // Process free spins if triggered
      if (result.triggeredFreeSpins) {
        freeSpinsTriggers++;

        let freeSpinsRemaining = result.freeSpinsAwarded;
        let accumulatedMultiplier = 1;

        while (freeSpinsRemaining > 0) {
          const freeSpinResult = this.mathModel.generateSpinResult(bet, true);
          spinWin += freeSpinResult.totalWin;
          freeSpinsWin += freeSpinResult.totalWin;
          totalTumbles += freeSpinResult.tumbleCount;

          // Handle retrigger
          if (freeSpinResult.triggeredFreeSpins) {
            const retriggerSpins = GameConfig.FREE_SPINS.RETRIGGER_SPINS[
              Math.min(freeSpinResult.scatterCount, 6) as 4 | 5 | 6
            ] || 0;
            freeSpinsRemaining += retriggerSpins;
          }

          freeSpinsRemaining--;
        }
      }

      totalWon += spinWin;

      if (spinWin > 0) {
        wins++;
      }

      if (spinWin > maxWin) {
        maxWin = spinWin;
      }

      // Track win distribution
      const winMultiple = spinWin / bet;
      if (winMultiple === 0) {
        winDistribution['0']++;
      } else if (winMultiple < 1) {
        winDistribution['0.01-1']++;
      } else if (winMultiple < 5) {
        winDistribution['1-5']++;
      } else if (winMultiple < 15) {
        winDistribution['5-15']++;
      } else if (winMultiple < 50) {
        winDistribution['15-50']++;
      } else if (winMultiple < 100) {
        winDistribution['50-100']++;
      } else {
        winDistribution['100+']++;
      }

      // Progress callback
      if (progressCallback && (i + 1) % batchSize === 0) {
        progressCallback((i + 1) / spins);
        // Allow UI to update
        await new Promise((resolve) => setTimeout(resolve, 0));
      }
    }

    const rtp = (totalWon / totalBet) * 100;
    const hitRate = (wins / spins) * 100;
    const averageWin = wins > 0 ? totalWon / wins : 0;
    const averageTumbles = totalTumbles / spins;
    const freeSpinTriggerRate = spins / freeSpinsTriggers;

    return {
      totalSpins: spins,
      totalBet,
      totalWon,
      rtp,
      hitRate,
      averageWin,
      maxWin,
      freeSpinsTriggers,
      freeSpinTriggerRate,
      averageTumbles,
      rtpBreakdown: {
        baseGame: (baseGameWin / totalBet) * 100,
        freeSpins: (freeSpinsWin / totalBet) * 100,
      },
      winDistribution,
    };
  }

  /**
   * Run a quick RTP check (fewer spins)
   */
  public quickCheck(spins = 100000, bet = 100): SimulationResult {
    // Synchronous version for quick checks
    let totalBet = 0;
    let totalWon = 0;
    let wins = 0;
    let maxWin = 0;
    let totalTumbles = 0;
    let freeSpinsTriggers = 0;
    let baseGameWin = 0;
    let freeSpinsWin = 0;

    const winDistribution: Record<string, number> = {
      '0': 0,
      '0.01-1': 0,
      '1-5': 0,
      '5-15': 0,
      '15-50': 0,
      '50-100': 0,
      '100+': 0,
    };

    for (let i = 0; i < spins; i++) {
      totalBet += bet;

      const result = this.mathModel.generateSpinResult(bet, false);
      let spinWin = result.totalWin;
      baseGameWin += result.totalWin;
      totalTumbles += result.tumbleCount;

      if (result.triggeredFreeSpins) {
        freeSpinsTriggers++;

        let freeSpinsRemaining = result.freeSpinsAwarded;

        while (freeSpinsRemaining > 0) {
          const freeSpinResult = this.mathModel.generateSpinResult(bet, true);
          spinWin += freeSpinResult.totalWin;
          freeSpinsWin += freeSpinResult.totalWin;
          totalTumbles += freeSpinResult.tumbleCount;

          if (freeSpinResult.triggeredFreeSpins) {
            const retriggerSpins = GameConfig.FREE_SPINS.RETRIGGER_SPINS[
              Math.min(freeSpinResult.scatterCount, 6) as 4 | 5 | 6
            ] || 0;
            freeSpinsRemaining += retriggerSpins;
          }

          freeSpinsRemaining--;
        }
      }

      totalWon += spinWin;

      if (spinWin > 0) {
        wins++;
      }

      if (spinWin > maxWin) {
        maxWin = spinWin;
      }

      const winMultiple = spinWin / bet;
      if (winMultiple === 0) {
        winDistribution['0']++;
      } else if (winMultiple < 1) {
        winDistribution['0.01-1']++;
      } else if (winMultiple < 5) {
        winDistribution['1-5']++;
      } else if (winMultiple < 15) {
        winDistribution['5-15']++;
      } else if (winMultiple < 50) {
        winDistribution['15-50']++;
      } else if (winMultiple < 100) {
        winDistribution['50-100']++;
      } else {
        winDistribution['100+']++;
      }
    }

    const rtp = (totalWon / totalBet) * 100;
    const hitRate = (wins / spins) * 100;
    const averageWin = wins > 0 ? totalWon / wins : 0;
    const averageTumbles = totalTumbles / spins;
    const freeSpinTriggerRate = freeSpinsTriggers > 0 ? spins / freeSpinsTriggers : Infinity;

    return {
      totalSpins: spins,
      totalBet,
      totalWon,
      rtp,
      hitRate,
      averageWin,
      maxWin,
      freeSpinsTriggers,
      freeSpinTriggerRate,
      averageTumbles,
      rtpBreakdown: {
        baseGame: (baseGameWin / totalBet) * 100,
        freeSpins: (freeSpinsWin / totalBet) * 100,
      },
      winDistribution,
    };
  }

  /**
   * Format simulation results for display
   */
  public static formatResults(result: SimulationResult): string {
    return `
=== RTP SIMULATION RESULTS ===
Total Spins: ${result.totalSpins.toLocaleString()}
Total Bet: ${(result.totalBet / 100).toLocaleString()} (${result.totalBet} cents)
Total Won: ${(result.totalWon / 100).toLocaleString()} (${result.totalWon} cents)

RTP: ${result.rtp.toFixed(2)}%
Hit Rate: ${result.hitRate.toFixed(2)}%
Average Win: ${(result.averageWin / 100).toFixed(2)}
Max Win: ${(result.maxWin / 100).toFixed(2)} (${(result.maxWin / 100).toFixed(0)}x)

Free Spins Triggers: ${result.freeSpinsTriggers}
Free Spin Trigger Rate: 1 in ${Math.round(result.freeSpinTriggerRate)} spins
Average Tumbles per Spin: ${result.averageTumbles.toFixed(2)}

RTP Breakdown:
- Base Game: ${result.rtpBreakdown.baseGame.toFixed(2)}%
- Free Spins: ${result.rtpBreakdown.freeSpins.toFixed(2)}%

Win Distribution:
${Object.entries(result.winDistribution)
  .map(([range, count]) => `- ${range}x: ${count} (${((count / result.totalSpins) * 100).toFixed(2)}%)`)
  .join('\n')}
==============================
    `.trim();
  }
}
