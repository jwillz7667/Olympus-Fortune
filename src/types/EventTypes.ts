import { GameState, SpinResult, WinResult, WinTier, FreeSpinsState } from './GameTypes';
import { SymbolType, GridPosition } from './SymbolTypes';

export enum GameEvent {
  // Game flow events
  GAME_READY = 'game:ready',
  GAME_RESIZE = 'game:resize',

  // State machine events
  STATE_CHANGED = 'state:changed',

  // Spin events
  SPIN_REQUESTED = 'spin:requested',
  SPIN_STARTED = 'spin:started',
  SPIN_RESULT_READY = 'spin:result_ready',
  SPIN_COMPLETE = 'spin:complete',
  REELS_STOPPING = 'reels:stopping',
  REEL_STOPPED = 'reel:stopped',
  ALL_REELS_STOPPED = 'reels:all_stopped',

  // Win events
  WIN_EVALUATED = 'win:evaluated',
  WIN_SHOWING = 'win:showing',
  WIN_SHOWN = 'win:shown',
  BIG_WIN_START = 'win:big_start',
  BIG_WIN_END = 'win:big_end',

  // Tumble events
  TUMBLE_STARTED = 'tumble:started',
  TUMBLE_REMOVING = 'tumble:removing',
  TUMBLE_DROPPING = 'tumble:dropping',
  TUMBLE_COMPLETE = 'tumble:complete',

  // Multiplier events
  MULTIPLIER_LANDED = 'multiplier:landed',
  MULTIPLIER_APPLIED = 'multiplier:applied',
  MULTIPLIER_ACCUMULATED = 'multiplier:accumulated',

  // Free spins events
  FREE_SPINS_TRIGGERED = 'freespins:triggered',
  FREE_SPINS_STARTED = 'freespins:started',
  FREE_SPIN_STARTED = 'freespin:started',
  FREE_SPIN_COMPLETE = 'freespin:complete',
  FREE_SPINS_RETRIGGER = 'freespins:retrigger',
  FREE_SPINS_ENDED = 'freespins:ended',

  // UI events
  BALANCE_CHANGED = 'ui:balance_changed',
  BET_CHANGED = 'ui:bet_changed',
  WIN_DISPLAY_UPDATE = 'ui:win_update',
  BUTTON_CLICKED = 'ui:button_clicked',

  // Audio events
  AUDIO_PLAY = 'audio:play',
  AUDIO_STOP = 'audio:stop',
  AUDIO_MUTE_TOGGLE = 'audio:mute_toggle',

  // Scatter events
  SCATTER_LANDED = 'scatter:landed',
  SCATTER_COUNT_UPDATED = 'scatter:count_updated',
}

export interface StateChangedPayload {
  previousState: GameState;
  newState: GameState;
}

export interface SpinStartedPayload {
  bet: number;
  balance: number;
}

export interface SpinResultPayload {
  result: SpinResult;
}

export interface ReelStoppedPayload {
  column: number;
  symbols: SymbolType[];
}

export interface WinEvaluatedPayload {
  wins: WinResult[];
  totalWin: number;
  tier: WinTier;
}

export interface TumblePayload {
  tumbleIndex: number;
  removedPositions: GridPosition[];
  newSymbols: Array<{ row: number; col: number; symbol: SymbolType }>;
}

export interface MultiplierPayload {
  position: GridPosition;
  value: number;
  totalMultiplier: number;
}

export interface FreeSpinsPayload {
  state: FreeSpinsState;
}

export interface BalanceChangedPayload {
  oldBalance: number;
  newBalance: number;
  change: number;
}

export interface BetChangedPayload {
  oldBet: number;
  newBet: number;
}

export interface WinDisplayPayload {
  amount: number;
  isAnimating: boolean;
}

export interface ScatterPayload {
  count: number;
  positions: GridPosition[];
}

export type EventPayloadMap = {
  [GameEvent.STATE_CHANGED]: StateChangedPayload;
  [GameEvent.SPIN_STARTED]: SpinStartedPayload;
  [GameEvent.SPIN_RESULT_READY]: SpinResultPayload;
  [GameEvent.REEL_STOPPED]: ReelStoppedPayload;
  [GameEvent.WIN_EVALUATED]: WinEvaluatedPayload;
  [GameEvent.TUMBLE_STARTED]: TumblePayload;
  [GameEvent.TUMBLE_REMOVING]: TumblePayload;
  [GameEvent.TUMBLE_DROPPING]: TumblePayload;
  [GameEvent.TUMBLE_COMPLETE]: TumblePayload;
  [GameEvent.MULTIPLIER_LANDED]: MultiplierPayload;
  [GameEvent.MULTIPLIER_APPLIED]: MultiplierPayload;
  [GameEvent.MULTIPLIER_ACCUMULATED]: MultiplierPayload;
  [GameEvent.FREE_SPINS_TRIGGERED]: FreeSpinsPayload;
  [GameEvent.FREE_SPINS_STARTED]: FreeSpinsPayload;
  [GameEvent.FREE_SPIN_STARTED]: FreeSpinsPayload;
  [GameEvent.FREE_SPIN_COMPLETE]: FreeSpinsPayload;
  [GameEvent.FREE_SPINS_RETRIGGER]: FreeSpinsPayload;
  [GameEvent.FREE_SPINS_ENDED]: FreeSpinsPayload;
  [GameEvent.BALANCE_CHANGED]: BalanceChangedPayload;
  [GameEvent.BET_CHANGED]: BetChangedPayload;
  [GameEvent.WIN_DISPLAY_UPDATE]: WinDisplayPayload;
  [GameEvent.SCATTER_LANDED]: ScatterPayload;
  [GameEvent.SCATTER_COUNT_UPDATED]: ScatterPayload;
};
