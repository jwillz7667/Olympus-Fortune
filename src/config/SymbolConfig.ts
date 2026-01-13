import { SymbolType, SymbolDefinition } from '../types/SymbolTypes';

export const SymbolConfig: Record<SymbolType, SymbolDefinition> = {
  [SymbolType.ZEUS]: {
    type: SymbolType.ZEUS,
    name: 'Zeus',
    weight: 4,
    color: 0xFFD700,
    minCount: 8,
    payouts: {
      8: 10,
      9: 25,
      10: 50,
      11: 100,
      12: 500,
    },
  },
  [SymbolType.CROWN]: {
    type: SymbolType.CROWN,
    name: 'Crown',
    weight: 6,
    color: 0xFFAA00,
    minCount: 8,
    payouts: {
      8: 5,
      9: 12.5,
      10: 25,
      11: 50,
      12: 250,
    },
  },
  [SymbolType.RING]: {
    type: SymbolType.RING,
    name: 'Ring',
    weight: 8,
    color: 0xE6B800,
    minCount: 8,
    payouts: {
      8: 2.5,
      9: 6,
      10: 12.5,
      11: 25,
      12: 100,
    },
  },
  [SymbolType.HOURGLASS]: {
    type: SymbolType.HOURGLASS,
    name: 'Hourglass',
    weight: 12,
    color: 0xC4A000,
    minCount: 8,
    payouts: {
      8: 1.5,
      9: 4,
      10: 8,
      11: 15,
      12: 50,
    },
  },
  [SymbolType.GOBLET]: {
    type: SymbolType.GOBLET,
    name: 'Goblet',
    weight: 14,
    color: 0xA08000,
    minCount: 8,
    payouts: {
      8: 1,
      9: 2.5,
      10: 5,
      11: 10,
      12: 25,
    },
  },
  [SymbolType.RED_GEM]: {
    type: SymbolType.RED_GEM,
    name: 'Red Gem',
    weight: 20,
    color: 0xFF4444,
    minCount: 8,
    payouts: {
      8: 0.5,
      9: 1,
      10: 2,
      11: 4,
      12: 10,
    },
  },
  [SymbolType.PURPLE_GEM]: {
    type: SymbolType.PURPLE_GEM,
    name: 'Purple Gem',
    weight: 22,
    color: 0xAA44FF,
    minCount: 8,
    payouts: {
      8: 0.4,
      9: 0.8,
      10: 1.5,
      11: 3,
      12: 8,
    },
  },
  [SymbolType.GREEN_GEM]: {
    type: SymbolType.GREEN_GEM,
    name: 'Green Gem',
    weight: 24,
    color: 0x44FF44,
    minCount: 8,
    payouts: {
      8: 0.3,
      9: 0.6,
      10: 1.2,
      11: 2.5,
      12: 6,
    },
  },
  [SymbolType.BLUE_GEM]: {
    type: SymbolType.BLUE_GEM,
    name: 'Blue Gem',
    weight: 26,
    color: 0x4488FF,
    minCount: 8,
    payouts: {
      8: 0.25,
      9: 0.5,
      10: 1,
      11: 2,
      12: 5,
    },
  },
  [SymbolType.SCATTER]: {
    type: SymbolType.SCATTER,
    name: 'Scatter',
    weight: 8,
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
  // Base game multiplier chance per position (5%)
  BASE_GAME_CHANCE: 0.05,
  // Free spins multiplier chance per position (15%)
  FREE_SPINS_CHANCE: 0.15,

  // Multiplier values and their weights
  VALUES: [
    { value: 2, weight: 100 },
    { value: 3, weight: 50 },
    { value: 4, weight: 30 },
    { value: 5, weight: 25 },
    { value: 6, weight: 20 },
    { value: 8, weight: 15 },
    { value: 10, weight: 10 },
    { value: 12, weight: 8 },
    { value: 15, weight: 6 },
    { value: 20, weight: 5 },
    { value: 25, weight: 4 },
    { value: 50, weight: 3 },
    { value: 100, weight: 2 },
    { value: 250, weight: 1 },
    { value: 500, weight: 1 },
  ],

  // Total weight for multiplier selection
  get TOTAL_WEIGHT(): number {
    return this.VALUES.reduce((sum, m) => sum + m.weight, 0);
  },
};
