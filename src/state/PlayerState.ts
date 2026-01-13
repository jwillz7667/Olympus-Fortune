import { FreeSpinsState, PlayerState as PlayerStateType } from '../types/GameTypes';
import { GameEvent, BalanceChangedPayload, BetChangedPayload, FreeSpinsPayload } from '../types/EventTypes';
import { eventBus } from '../core/EventEmitter';
import { GameConfig } from '../config/GameConfig';

export class PlayerStateManager {
  private balance: number;
  private currentBet: number;
  private totalBet: number;
  private totalWon: number;
  private currency: string;
  private currentWin: number;

  private freeSpinsState: FreeSpinsState;

  constructor() {
    this.balance = GameConfig.BETTING.DEFAULT_BALANCE;
    this.currentBet = GameConfig.BETTING.DEFAULT_BET;
    this.totalBet = 0;
    this.totalWon = 0;
    this.currency = '$';
    this.currentWin = 0;

    this.freeSpinsState = {
      isActive: false,
      spinsRemaining: 0,
      spinsAwarded: 0,
      spinsUsed: 0,
      accumulatedMultiplier: 1,
      totalWinDuringFeature: 0,
      retriggerCount: 0,
    };
  }

  // Balance methods
  public getBalance(): number {
    return this.balance;
  }

  public getBalanceDisplay(): string {
    return this.formatCurrency(this.balance);
  }

  public setBalance(amount: number): void {
    const oldBalance = this.balance;
    this.balance = Math.max(0, amount);

    const payload: BalanceChangedPayload = {
      oldBalance,
      newBalance: this.balance,
      change: this.balance - oldBalance,
    };
    eventBus.emit(GameEvent.BALANCE_CHANGED, payload);
  }

  public addBalance(amount: number): void {
    this.setBalance(this.balance + amount);
  }

  public deductBalance(amount: number): boolean {
    if (this.balance < amount) {
      return false;
    }
    this.setBalance(this.balance - amount);
    return true;
  }

  public canAffordBet(): boolean {
    return this.balance >= this.currentBet;
  }

  // Bet methods
  public getCurrentBet(): number {
    return this.currentBet;
  }

  public getBetDisplay(): string {
    return this.formatCurrency(this.currentBet);
  }

  public setCurrentBet(bet: number): void {
    const oldBet = this.currentBet;
    const clampedBet = Math.max(
      GameConfig.BETTING.MIN_BET,
      Math.min(GameConfig.BETTING.MAX_BET, bet)
    );
    this.currentBet = clampedBet;

    if (oldBet !== clampedBet) {
      const payload: BetChangedPayload = {
        oldBet,
        newBet: clampedBet,
      };
      eventBus.emit(GameEvent.BET_CHANGED, payload);
    }
  }

  public increaseBet(): void {
    const levels = GameConfig.BETTING.BET_LEVELS;
    const currentIndex = levels.indexOf(this.currentBet);

    if (currentIndex < levels.length - 1) {
      this.setCurrentBet(levels[currentIndex + 1]);
    } else if (currentIndex === -1) {
      // Find nearest higher level
      const nextLevel = levels.find((l) => l > this.currentBet);
      if (nextLevel) {
        this.setCurrentBet(nextLevel);
      }
    }
  }

  public decreaseBet(): void {
    const levels = GameConfig.BETTING.BET_LEVELS;
    const currentIndex = levels.indexOf(this.currentBet);

    if (currentIndex > 0) {
      this.setCurrentBet(levels[currentIndex - 1]);
    } else if (currentIndex === -1) {
      // Find nearest lower level
      const prevLevel = [...levels].reverse().find((l) => l < this.currentBet);
      if (prevLevel) {
        this.setCurrentBet(prevLevel);
      }
    }
  }

  // Current win methods
  public getCurrentWin(): number {
    return this.currentWin;
  }

  public getCurrentWinDisplay(): string {
    return this.formatCurrency(this.currentWin);
  }

  public setCurrentWin(amount: number): void {
    this.currentWin = amount;
  }

  public addToCurrentWin(amount: number): void {
    this.currentWin += amount;
  }

  public clearCurrentWin(): void {
    this.currentWin = 0;
  }

  // Totals
  public addToTotalBet(amount: number): void {
    this.totalBet += amount;
  }

  public addToTotalWon(amount: number): void {
    this.totalWon += amount;
  }

  public getTotalBet(): number {
    return this.totalBet;
  }

  public getTotalWon(): number {
    return this.totalWon;
  }

  // Free spins state
  public getFreeSpinsState(): FreeSpinsState {
    return { ...this.freeSpinsState };
  }

  public startFreeSpins(spinsAwarded: number): void {
    this.freeSpinsState = {
      isActive: true,
      spinsRemaining: spinsAwarded,
      spinsAwarded,
      spinsUsed: 0,
      accumulatedMultiplier: 1,
      totalWinDuringFeature: 0,
      retriggerCount: 0,
    };

    const payload: FreeSpinsPayload = { state: this.getFreeSpinsState() };
    eventBus.emit(GameEvent.FREE_SPINS_STARTED, payload);
  }

  public useFreeSpinTurn(): void {
    if (this.freeSpinsState.isActive && this.freeSpinsState.spinsRemaining > 0) {
      this.freeSpinsState.spinsRemaining--;
      this.freeSpinsState.spinsUsed++;
    }
  }

  public addFreeSpins(count: number): void {
    this.freeSpinsState.spinsRemaining += count;
    this.freeSpinsState.retriggerCount++;

    const payload: FreeSpinsPayload = { state: this.getFreeSpinsState() };
    eventBus.emit(GameEvent.FREE_SPINS_RETRIGGER, payload);
  }

  public addToAccumulatedMultiplier(value: number): void {
    this.freeSpinsState.accumulatedMultiplier += value;
  }

  public getAccumulatedMultiplier(): number {
    return this.freeSpinsState.accumulatedMultiplier;
  }

  public addToFreeSpinsWin(amount: number): void {
    this.freeSpinsState.totalWinDuringFeature += amount;
  }

  public endFreeSpins(): void {
    const payload: FreeSpinsPayload = { state: this.getFreeSpinsState() };
    eventBus.emit(GameEvent.FREE_SPINS_ENDED, payload);

    this.freeSpinsState = {
      isActive: false,
      spinsRemaining: 0,
      spinsAwarded: 0,
      spinsUsed: 0,
      accumulatedMultiplier: 1,
      totalWinDuringFeature: 0,
      retriggerCount: 0,
    };
  }

  public isInFreeSpins(): boolean {
    return this.freeSpinsState.isActive;
  }

  public hasRemainingFreeSpins(): boolean {
    return this.freeSpinsState.isActive && this.freeSpinsState.spinsRemaining > 0;
  }

  // Utility
  public formatCurrency(cents: number): string {
    return `${this.currency}${(cents / 100).toFixed(2)}`;
  }

  public getState(): PlayerStateType {
    return {
      balance: this.balance,
      currentBet: this.currentBet,
      totalBet: this.totalBet,
      totalWon: this.totalWon,
      currency: this.currency,
    };
  }

  public reset(): void {
    this.balance = GameConfig.BETTING.DEFAULT_BALANCE;
    this.currentBet = GameConfig.BETTING.DEFAULT_BET;
    this.totalBet = 0;
    this.totalWon = 0;
    this.currentWin = 0;
    this.freeSpinsState = {
      isActive: false,
      spinsRemaining: 0,
      spinsAwarded: 0,
      spinsUsed: 0,
      accumulatedMultiplier: 1,
      totalWinDuringFeature: 0,
      retriggerCount: 0,
    };
  }
}
