import { SymbolType, SymbolDefinition } from '../types/SymbolTypes';

export const SymbolConfig: Record<SymbolType, SymbolDefinition> = {
  [SymbolType.ZEUS]: {
    type: SymbolType.ZEUS,
    name: 'Zeus',
    weight: 8,
    color: 0xFFD700,
    minCount: 8,
    payouts: {
      8: 7,
      9: 14,
      10: 25,
      11: 50,
      12: 125,
    },
  },
  [SymbolType.CROWN]: {
    type: SymbolType.CROWN,
    name: 'Crown',
    weight: 10,
    color: 0xFFAA00,
    minCount: 8,
    payouts: {
      8: 5,
      9: 10,
      10: 20,
      11: 40,
      12: 100,
    },
  },
  [SymbolType.RING]: {
    type: SymbolType.RING,
    name: 'Ring',
    weight: 12,
    color: 0xE6B800,
    minCount: 8,
    payouts: {
      8: 3.5,
      9: 7,
      10: 14,
      11: 25,
      12: 70,
    },
  },
  [SymbolType.HOURGLASS]: {
    type: SymbolType.HOURGLASS,
    name: 'Hourglass',
    weight: 14,
    color: 0xC4A000,
    minCount: 8,
    payouts: {
      8: 2.4,
      9: 4.8,
      10: 9,
      11: 18,
      12: 50,
    },
  },
  [SymbolType.GOBLET]: {
    type: SymbolType.GOBLET,
    name: 'Goblet',
    weight: 16,
    color: 0xA08000,
    minCount: 8,
    payouts: {
      8: 1.7,
      9: 3.4,
      10: 7,
      11: 14,
      12: 38,
    },
  },
  [SymbolType.RED_GEM]: {
    type: SymbolType.RED_GEM,
    name: 'Red Gem',
    weight: 16,
    color: 0xFF4444,
    minCount: 8,
    payouts: {
      8: 1,
      9: 2,
      10: 4,
      11: 8,
      12: 25,
    },
  },
  [SymbolType.PURPLE_GEM]: {
    type: SymbolType.PURPLE_GEM,
    name: 'Purple Gem',
    weight: 16,
    color: 0xAA44FF,
    minCount: 8,
    payouts: {
      8: 0.7,
      9: 1.4,
      10: 2.8,
      11: 5.5,
      12: 20,
    },
  },
  [SymbolType.GREEN_GEM]: {
    type: SymbolType.GREEN_GEM,
    name: 'Green Gem',
    weight: 16,
    color: 0x44FF44,
    minCount: 8,
    payouts: {
      8: 0.5,
      9: 1,
      10: 2,
      11: 4,
      12: 15,
    },
  },
  [SymbolType.BLUE_GEM]: {
    type: SymbolType.BLUE_GEM,
    name: 'Blue Gem',
    weight: 16,
    color: 0x4488FF,
    minCount: 8,
    payouts: {
      8: 0.35,
      9: 0.7,
      10: 1.4,
      11: 2.8,
      12: 12,
    },
  },
  [SymbolType.SCATTER]: {
    type: SymbolType.SCATTER,
    name: 'Scatter',
    weight: 2,
    color: 0x00FFFF,
    minCount: 4,
    payouts: {
      4: 3,
      5: 5,
      6: 100,
    },
  },
};

// Calculate total weight for probability calculations
export const TOTAL_SYMBOL_WEIGHT = Object.values(SymbolConfig).reduce(
  (sum, symbol) => sum + symbol.weight,
  0
);

// Regular symbols (excludes scatter for certain calculations)
export const REGULAR_SYMBOLS = Object.values(SymbolConfig).filter(
  (s) => s.type !== SymbolType.SCATTER
);

// Get symbol weight probability
export function getSymbolProbability(type: SymbolType): number {
  return SymbolConfig[type].weight / TOTAL_SYMBOL_WEIGHT;
}

// Multiplier configuration
export const MultiplierConfig = {
  // Base game multiplier chance per position (0.5%)
  BASE_GAME_CHANCE: 0.005,
  // Free spins multiplier chance per position (2%)
  FREE_SPINS_CHANCE: 0.02,

  // Multiplier values and their weights - reduced high values
  VALUES: [
    { value: 2, weight: 150 },
    { value: 3, weight: 80 },
    { value: 4, weight: 40 },
    { value: 5, weight: 25 },
    { value: 6, weight: 15 },
    { value: 8, weight: 10 },
    { value: 10, weight: 6 },
    { value: 15, weight: 4 },
    { value: 20, weight: 2 },
    { value: 25, weight: 1 },
    { value: 50, weight: 1 },
  ],

  // Total weight for multiplier selection
  get TOTAL_WEIGHT(): number {
    return this.VALUES.reduce((sum, m) => sum + m.weight, 0);
  },
};
