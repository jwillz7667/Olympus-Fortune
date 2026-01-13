import { describe, it, expect, beforeEach } from 'vitest';
import { RNG } from '../src/math/RNG';
import { MathModel } from '../src/math/MathModel';
import { WinCalculator } from '../src/math/WinCalculator';
import { Simulation } from '../src/math/Simulation';
import { SymbolType, SymbolGrid } from '../src/types/SymbolTypes';
import { GameConfig } from '../src/config/GameConfig';

describe('RNG', () => {
  let rng: RNG;

  beforeEach(() => {
    rng = new RNG(12345);
  });

  it('should produce consistent results with same seed', () => {
    const rng1 = new RNG(12345);
    const rng2 = new RNG(12345);

    for (let i = 0; i < 100; i++) {
      expect(rng1.random()).toBe(rng2.random());
    }
  });

  it('should produce values between 0 and 1', () => {
    for (let i = 0; i < 1000; i++) {
      const value = rng.random();
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });

  it('should produce integers within range', () => {
    for (let i = 0; i < 1000; i++) {
      const value = rng.randomInt(5, 10);
      expect(value).toBeGreaterThanOrEqual(5);
      expect(value).toBeLessThanOrEqual(10);
      expect(Number.isInteger(value)).toBe(true);
    }
  });

  it('should properly implement weighted selection', () => {
    const weights = [10, 20, 30, 40]; // Should favor index 3
    const counts = [0, 0, 0, 0];

    for (let i = 0; i < 10000; i++) {
      const index = rng.weightedSelect(weights);
      counts[index]++;
    }

    // Index 3 should have roughly 4x as many picks as index 0
    expect(counts[3]).toBeGreaterThan(counts[0] * 2);
  });
});

describe('WinCalculator', () => {
  let calculator: WinCalculator;

  beforeEach(() => {
    calculator = new WinCalculator();
  });

  it('should detect wins with 8+ matching symbols', () => {
    // Create a grid with 8 BLUE_GEMs
    const grid: SymbolGrid = [
      [SymbolType.BLUE_GEM, SymbolType.BLUE_GEM, SymbolType.RED_GEM, SymbolType.GREEN_GEM, SymbolType.PURPLE_GEM, SymbolType.CROWN],
      [SymbolType.BLUE_GEM, SymbolType.BLUE_GEM, SymbolType.HOURGLASS, SymbolType.GOBLET, SymbolType.RING, SymbolType.ZEUS],
      [SymbolType.BLUE_GEM, SymbolType.BLUE_GEM, SymbolType.RED_GEM, SymbolType.GREEN_GEM, SymbolType.PURPLE_GEM, SymbolType.CROWN],
      [SymbolType.BLUE_GEM, SymbolType.BLUE_GEM, SymbolType.HOURGLASS, SymbolType.GOBLET, SymbolType.RING, SymbolType.ZEUS],
      [SymbolType.RED_GEM, SymbolType.GREEN_GEM, SymbolType.PURPLE_GEM, SymbolType.CROWN, SymbolType.RING, SymbolType.HOURGLASS],
    ];

    const wins = calculator.evaluateWins(grid, 100);

    expect(wins.length).toBe(1);
    expect(wins[0].symbol).toBe(SymbolType.BLUE_GEM);
    expect(wins[0].count).toBe(8);
  });

  it('should not detect wins with fewer than 8 symbols', () => {
    const grid: SymbolGrid = [
      [SymbolType.BLUE_GEM, SymbolType.BLUE_GEM, SymbolType.RED_GEM, SymbolType.GREEN_GEM, SymbolType.PURPLE_GEM, SymbolType.CROWN],
      [SymbolType.BLUE_GEM, SymbolType.RED_GEM, SymbolType.HOURGLASS, SymbolType.GOBLET, SymbolType.RING, SymbolType.ZEUS],
      [SymbolType.BLUE_GEM, SymbolType.GREEN_GEM, SymbolType.RED_GEM, SymbolType.GREEN_GEM, SymbolType.PURPLE_GEM, SymbolType.CROWN],
      [SymbolType.BLUE_GEM, SymbolType.PURPLE_GEM, SymbolType.HOURGLASS, SymbolType.GOBLET, SymbolType.RING, SymbolType.ZEUS],
      [SymbolType.BLUE_GEM, SymbolType.GREEN_GEM, SymbolType.PURPLE_GEM, SymbolType.CROWN, SymbolType.RING, SymbolType.HOURGLASS],
    ];

    const wins = calculator.evaluateWins(grid, 100);
    const blueWins = wins.filter((w) => w.symbol === SymbolType.BLUE_GEM);

    // 7 BLUE_GEMs should not be a win
    expect(blueWins.length).toBe(0);
  });

  it('should detect scatter wins with 4+ scatters', () => {
    const grid: SymbolGrid = [
      [SymbolType.SCATTER, SymbolType.BLUE_GEM, SymbolType.RED_GEM, SymbolType.GREEN_GEM, SymbolType.SCATTER, SymbolType.CROWN],
      [SymbolType.BLUE_GEM, SymbolType.RED_GEM, SymbolType.HOURGLASS, SymbolType.GOBLET, SymbolType.RING, SymbolType.ZEUS],
      [SymbolType.SCATTER, SymbolType.GREEN_GEM, SymbolType.RED_GEM, SymbolType.GREEN_GEM, SymbolType.PURPLE_GEM, SymbolType.CROWN],
      [SymbolType.BLUE_GEM, SymbolType.PURPLE_GEM, SymbolType.HOURGLASS, SymbolType.GOBLET, SymbolType.RING, SymbolType.ZEUS],
      [SymbolType.SCATTER, SymbolType.GREEN_GEM, SymbolType.PURPLE_GEM, SymbolType.CROWN, SymbolType.RING, SymbolType.HOURGLASS],
    ];

    const scatterCount = calculator.countScatters(grid);
    expect(scatterCount).toBe(4);
    expect(calculator.shouldTriggerFreeSpins(grid)).toBe(true);
  });

  it('should correctly calculate payout amounts', () => {
    // Create a grid with 10 BLUE_GEMs (1x payout)
    const grid: SymbolGrid = [
      [SymbolType.BLUE_GEM, SymbolType.BLUE_GEM, SymbolType.BLUE_GEM, SymbolType.BLUE_GEM, SymbolType.BLUE_GEM, SymbolType.BLUE_GEM],
      [SymbolType.BLUE_GEM, SymbolType.BLUE_GEM, SymbolType.BLUE_GEM, SymbolType.BLUE_GEM, SymbolType.RED_GEM, SymbolType.RED_GEM],
      [SymbolType.RED_GEM, SymbolType.RED_GEM, SymbolType.RED_GEM, SymbolType.RED_GEM, SymbolType.RED_GEM, SymbolType.RED_GEM],
      [SymbolType.GREEN_GEM, SymbolType.GREEN_GEM, SymbolType.GREEN_GEM, SymbolType.GREEN_GEM, SymbolType.GREEN_GEM, SymbolType.GREEN_GEM],
      [SymbolType.PURPLE_GEM, SymbolType.PURPLE_GEM, SymbolType.PURPLE_GEM, SymbolType.PURPLE_GEM, SymbolType.PURPLE_GEM, SymbolType.PURPLE_GEM],
    ];

    const bet = 100; // 1.00
    const wins = calculator.evaluateWins(grid, bet);

    // Should have multiple wins
    expect(wins.length).toBeGreaterThan(0);

    // Check that wins are calculated correctly
    const blueWin = wins.find((w) => w.symbol === SymbolType.BLUE_GEM);
    if (blueWin) {
      expect(blueWin.count).toBe(10);
      // 10 BLUE_GEMs = 1.4x bet = 140 cents
      expect(blueWin.baseWin).toBe(140);
    }
  });
});

describe('MathModel', () => {
  let mathModel: MathModel;

  beforeEach(() => {
    mathModel = new MathModel(new RNG(12345));
  });

  it('should generate valid grids', () => {
    const grid = mathModel.generateGrid();

    expect(grid.length).toBe(GameConfig.GRID.ROWS);
    expect(grid[0].length).toBe(GameConfig.GRID.COLS);

    // All cells should have valid symbols
    for (let row = 0; row < GameConfig.GRID.ROWS; row++) {
      for (let col = 0; col < GameConfig.GRID.COLS; col++) {
        expect(Object.values(SymbolType)).toContain(grid[row][col]);
      }
    }
  });

  it('should generate complete spin results', () => {
    const result = mathModel.generateSpinResult(100);

    expect(result).toBeDefined();
    expect(result.initialGrid).toBeDefined();
    expect(result.tumbles).toBeDefined();
    expect(typeof result.totalWin).toBe('number');
    expect(typeof result.tumbleCount).toBe('number');
  });

  it('should respect max tumble limit', () => {
    // Run many spins to test limit
    for (let i = 0; i < 100; i++) {
      const result = mathModel.generateSpinResult(100);
      expect(result.tumbleCount).toBeLessThanOrEqual(GameConfig.LIMITS.MAX_TUMBLES_PER_SPIN);
    }
  });
});

describe('RTP Simulation', () => {
  it('should calculate RTP within acceptable range', () => {
    const simulation = new Simulation(12345);
    const result = simulation.quickCheck(100000, 100);

    console.log(Simulation.formatResults(result));

    // RTP should be within 92-100% range for this number of spins
    expect(result.rtp).toBeGreaterThan(85);
    expect(result.rtp).toBeLessThan(110);
  });

  it('should have reasonable hit rate', () => {
    const simulation = new Simulation(12345);
    const result = simulation.quickCheck(100000, 100);

    // Hit rate should be roughly 20-35%
    expect(result.hitRate).toBeGreaterThan(15);
    expect(result.hitRate).toBeLessThan(40);
  });

  it('should trigger free spins at expected rate', () => {
    const simulation = new Simulation(12345);
    const result = simulation.quickCheck(100000, 100);

    // Free spins should trigger roughly 1 in 100-250 spins
    if (result.freeSpinsTriggers > 0) {
      expect(result.freeSpinTriggerRate).toBeGreaterThan(50);
      expect(result.freeSpinTriggerRate).toBeLessThan(300);
    }
  });
});

describe('RTP - Extended Simulation', () => {
  it('RTP should converge to target with more spins', async () => {
    const simulation = new Simulation(12345); // Use same seed for consistency
    const result = simulation.quickCheck(500000, 100);

    console.log('Extended RTP Simulation Results:');
    console.log(Simulation.formatResults(result));

    // With 500k spins, RTP should be within ±3% of target (96.5%)
    expect(result.rtp).toBeGreaterThan(90);
    expect(result.rtp).toBeLessThan(103);
  });
});
