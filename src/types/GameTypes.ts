import { SymbolType, GridPosition, SymbolGrid } from './SymbolTypes';

export enum GameState {
  IDLE = 'IDLE',
  SPINNING = 'SPINNING',
  STOPPING = 'STOPPING',
  EVALUATING = 'EVALUATING',
  SHOWING_WINS = 'SHOWING_WINS',
  TUMBLING = 'TUMBLING',
  FREE_SPINS_INTRO = 'FREE_SPINS_INTRO',
  FREE_SPINS = 'FREE_SPINS',
  FREE_SPINS_OUTRO = 'FREE_SPINS_OUTRO',
  BIG_WIN = 'BIG_WIN',
}

export interface WinResult {
  symbol: SymbolType;
  positions: GridPosition[];
  count: number;
  baseWin: number;
  multiplier: number;
  totalWin: number;
}

export interface MultiplierInstance {
  position: GridPosition;
  value: number;
  tumbleIndex: number;
}

export interface TumbleResult {
  tumbleIndex: number;
  wins: WinResult[];
  multipliers: MultiplierInstance[];
  gridBefore: SymbolGrid;
  gridAfter: SymbolGrid;
  removedPositions: GridPosition[];
  newSymbols: Array<{ row: number; col: number; symbol: SymbolType }>;
  tumbleWin: number;
}

export interface SpinResult {
  initialGrid: SymbolGrid;
  tumbles: TumbleResult[];
  totalWin: number;
  tumbleCount: number;
  scatterCount: number;
  triggeredFreeSpins: boolean;
  freeSpinsAwarded: number;
}

export interface FreeSpinsState {
  isActive: boolean;
  spinsRemaining: number;
  spinsAwarded: number;
  spinsUsed: number;
  accumulatedMultiplier: number;
  totalWinDuringFeature: number;
  retriggerCount: number;
}

export interface PlayerState {
  balance: number;
  currentBet: number;
  totalBet: number;
  totalWon: number;
  currency: string;
}

export enum WinTier {
  NONE = 'NONE',
  SMALL = 'SMALL',
  MEDIUM = 'MEDIUM',
  BIG = 'BIG',
  MEGA = 'MEGA',
  EPIC = 'EPIC',
  LEGENDARY = 'LEGENDARY',
}

export interface GameSession {
  sessionId: string;
  startTime: number;
  spinsPlayed: number;
  totalWagered: number;
  totalWon: number;
}

export const WIN_TIER_THRESHOLDS: Record<WinTier, number> = {
  [WinTier.NONE]: 0,
  [WinTier.SMALL]: 1,
  [WinTier.MEDIUM]: 5,
  [WinTier.BIG]: 15,
  [WinTier.MEGA]: 30,
  [WinTier.EPIC]: 60,
  [WinTier.LEGENDARY]: 100,
};
