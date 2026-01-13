import { GameState as GameStateEnum } from '../types/GameTypes';
import { GameEvent, StateChangedPayload } from '../types/EventTypes';
import { eventBus } from '../core/EventEmitter';

// Valid state transitions
const VALID_TRANSITIONS: Record<GameStateEnum, GameStateEnum[]> = {
  [GameStateEnum.IDLE]: [GameStateEnum.SPINNING, GameStateEnum.FREE_SPINS_INTRO],
  [GameStateEnum.SPINNING]: [GameStateEnum.STOPPING],
  [GameStateEnum.STOPPING]: [GameStateEnum.EVALUATING],
  [GameStateEnum.EVALUATING]: [GameStateEnum.SHOWING_WINS, GameStateEnum.IDLE, GameStateEnum.FREE_SPINS_INTRO],
  [GameStateEnum.SHOWING_WINS]: [GameStateEnum.TUMBLING, GameStateEnum.BIG_WIN, GameStateEnum.IDLE, GameStateEnum.FREE_SPINS_INTRO],
  [GameStateEnum.TUMBLING]: [GameStateEnum.EVALUATING],
  [GameStateEnum.FREE_SPINS_INTRO]: [GameStateEnum.FREE_SPINS],
  [GameStateEnum.FREE_SPINS]: [GameStateEnum.SPINNING, GameStateEnum.FREE_SPINS_OUTRO],
  [GameStateEnum.FREE_SPINS_OUTRO]: [GameStateEnum.IDLE, GameStateEnum.BIG_WIN],
  [GameStateEnum.BIG_WIN]: [GameStateEnum.IDLE, GameStateEnum.FREE_SPINS_INTRO],
};

export class GameStateMachine {
  private currentState: GameStateEnum = GameStateEnum.IDLE;
  private previousState: GameStateEnum = GameStateEnum.IDLE;
  private stateHistory: Array<{ state: GameStateEnum; timestamp: number }> = [];
  private historyLimit = 50;

  constructor() {
    this.stateHistory.push({
      state: this.currentState,
      timestamp: Date.now(),
    });
  }

  public getState(): GameStateEnum {
    return this.currentState;
  }

  public getPreviousState(): GameStateEnum {
    return this.previousState;
  }

  public canTransitionTo(newState: GameStateEnum): boolean {
    const validTargets = VALID_TRANSITIONS[this.currentState];
    return validTargets?.includes(newState) ?? false;
  }

  public transitionTo(newState: GameStateEnum): boolean {
    if (!this.canTransitionTo(newState)) {
      console.warn(
        `Invalid state transition: ${this.currentState} -> ${newState}`
      );
      return false;
    }

    this.previousState = this.currentState;
    this.currentState = newState;

    // Record history
    this.stateHistory.push({
      state: newState,
      timestamp: Date.now(),
    });

    // Trim history
    if (this.stateHistory.length > this.historyLimit) {
      this.stateHistory.shift();
    }

    // Emit state change event
    const payload: StateChangedPayload = {
      previousState: this.previousState,
      newState: this.currentState,
    };
    eventBus.emit(GameEvent.STATE_CHANGED, payload);

    return true;
  }

  public forceState(newState: GameStateEnum): void {
    this.previousState = this.currentState;
    this.currentState = newState;

    this.stateHistory.push({
      state: newState,
      timestamp: Date.now(),
    });

    const payload: StateChangedPayload = {
      previousState: this.previousState,
      newState: this.currentState,
    };
    eventBus.emit(GameEvent.STATE_CHANGED, payload);
  }

  // Convenience state checks
  public isIdle(): boolean {
    return this.currentState === GameStateEnum.IDLE;
  }

  public isSpinning(): boolean {
    return (
      this.currentState === GameStateEnum.SPINNING ||
      this.currentState === GameStateEnum.STOPPING
    );
  }

  public isEvaluating(): boolean {
    return this.currentState === GameStateEnum.EVALUATING;
  }

  public isShowingWins(): boolean {
    return this.currentState === GameStateEnum.SHOWING_WINS;
  }

  public isTumbling(): boolean {
    return this.currentState === GameStateEnum.TUMBLING;
  }

  public isInFreeSpins(): boolean {
    return (
      this.currentState === GameStateEnum.FREE_SPINS ||
      this.currentState === GameStateEnum.FREE_SPINS_INTRO ||
      this.currentState === GameStateEnum.FREE_SPINS_OUTRO
    );
  }

  public isShowingBigWin(): boolean {
    return this.currentState === GameStateEnum.BIG_WIN;
  }

  public canSpin(): boolean {
    return this.currentState === GameStateEnum.IDLE;
  }

  public canChangeBet(): boolean {
    return this.currentState === GameStateEnum.IDLE;
  }

  public getStateHistory(): Array<{ state: GameStateEnum; timestamp: number }> {
    return [...this.stateHistory];
  }

  public reset(): void {
    this.currentState = GameStateEnum.IDLE;
    this.previousState = GameStateEnum.IDLE;
    this.stateHistory = [
      {
        state: GameStateEnum.IDLE,
        timestamp: Date.now(),
      },
    ];
  }
}
