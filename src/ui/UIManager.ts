import * as PIXI from 'pixi.js';
import { SpinButton } from './SpinButton';
import { BetSelector } from './BetSelector';
import { BalanceDisplay } from './BalanceDisplay';
import { WinDisplay } from './WinDisplay';
import { BigWinPopup } from './BigWinPopup';
import { FreeSpinsDisplay } from './FreeSpinsDisplay';
import { GameConfig } from '../config/GameConfig';
import { WinTier, WIN_TIER_THRESHOLDS } from '../types/GameTypes';

export class UIManager extends PIXI.Container {
  private spinButton: SpinButton;
  private betSelector: BetSelector;
  private balanceDisplay: BalanceDisplay;
  private winDisplay: WinDisplay;
  private bigWinPopup: BigWinPopup;
  private freeSpinsDisplay: FreeSpinsDisplay;
  private bottomPanel: PIXI.Graphics;

  // Callbacks
  public onSpinRequested: (() => void) | null = null;
  public onBetChanged: ((bet: number) => void) | null = null;

  constructor() {
    super();

    // Create components
    this.bottomPanel = new PIXI.Graphics();
    this.spinButton = new SpinButton();
    this.betSelector = new BetSelector();
    this.balanceDisplay = new BalanceDisplay();
    this.winDisplay = new WinDisplay();
    this.bigWinPopup = new BigWinPopup();
    this.freeSpinsDisplay = new FreeSpinsDisplay();

    // Add to container in correct order
    this.addChild(this.bottomPanel);
    this.addChild(this.balanceDisplay);
    this.addChild(this.betSelector);
    this.addChild(this.winDisplay);
    this.addChild(this.spinButton);
    this.addChild(this.freeSpinsDisplay);
    this.addChild(this.bigWinPopup); // On top

    this.drawBottomPanel();
    this.setupCallbacks();
  }

  private drawBottomPanel(): void {
    this.bottomPanel.clear();

    // Bottom panel background
    this.bottomPanel.beginFill(0x0a0a1a, 0.9);
    this.bottomPanel.drawRect(
      0,
      GameConfig.DESIGN_HEIGHT - 120,
      GameConfig.DESIGN_WIDTH,
      120
    );
    this.bottomPanel.endFill();

    // Top border
    this.bottomPanel.beginFill(GameConfig.COLORS.PRIMARY_GOLD, 0.5);
    this.bottomPanel.drawRect(0, GameConfig.DESIGN_HEIGHT - 120, GameConfig.DESIGN_WIDTH, 3);
    this.bottomPanel.endFill();
  }

  private setupCallbacks(): void {
    this.spinButton.onSpin = () => {
      this.onSpinRequested?.();
    };

    this.betSelector.onBetChange = (bet: number) => {
      this.onBetChanged?.(bet);
    };
  }

  // Spin button controls
  public enableSpinButton(): void {
    this.spinButton.enable();
  }

  public disableSpinButton(): void {
    this.spinButton.disable();
  }

  public setSpinning(spinning: boolean): void {
    this.spinButton.setSpinning(spinning);
  }

  // Bet controls
  public enableBetSelector(): void {
    this.betSelector.enable();
  }

  public disableBetSelector(): void {
    this.betSelector.disable();
  }

  public setBet(bet: number): void {
    this.betSelector.setBet(bet);
  }

  public getBet(): number {
    return this.betSelector.getBet();
  }

  // Balance
  public setBalance(balance: number, animate = false): void {
    this.balanceDisplay.setBalance(balance, animate);
  }

  public getBalance(): number {
    return this.balanceDisplay.getBalance();
  }

  // Win display
  public showWin(amount: number, bet: number): void {
    this.winDisplay.setWin(amount, bet, true);
  }

  public addToWin(amount: number, bet: number): void {
    this.winDisplay.addToWin(amount, bet);
  }

  public hideWin(): void {
    this.winDisplay.hide();
  }

  public resetWin(): void {
    this.winDisplay.reset();
  }

  public getCurrentWin(): number {
    return this.winDisplay.getCurrentWin();
  }

  // Big win popup
  public async showBigWin(amount: number, bet: number): Promise<void> {
    const multiplier = amount / bet;
    if (multiplier >= WIN_TIER_THRESHOLDS[WinTier.BIG]) {
      await this.bigWinPopup.show(amount, bet);
    }
  }

  public skipBigWin(): void {
    this.bigWinPopup.skip();
  }

  public isBigWinActive(): boolean {
    return this.bigWinPopup.isActive();
  }

  // Free spins display
  public showFreeSpins(totalSpins: number): void {
    this.freeSpinsDisplay.show(totalSpins);
  }

  public hideFreeSpins(): void {
    this.freeSpinsDisplay.hide();
  }

  public setFreeSpinsRemaining(remaining: number): void {
    this.freeSpinsDisplay.setSpinsRemaining(remaining);
  }

  public addFreeSpins(count: number): void {
    this.freeSpinsDisplay.addSpins(count);
  }

  public setFreeSpinsMultiplier(value: number): void {
    this.freeSpinsDisplay.setMultiplier(value);
  }

  public addToFreeSpinsMultiplier(value: number): void {
    this.freeSpinsDisplay.addToMultiplier(value);
  }

  public getFreeSpinsMultiplier(): number {
    return this.freeSpinsDisplay.getMultiplier();
  }

  public resetFreeSpins(): void {
    this.freeSpinsDisplay.reset();
  }

  // UI state for game phases
  public setIdleState(): void {
    this.enableSpinButton();
    this.enableBetSelector();
    this.setSpinning(false);
  }

  public setSpinningState(): void {
    this.disableSpinButton();
    this.disableBetSelector();
    this.setSpinning(true);
    this.resetWin();
  }

  public setFreeSpinsState(): void {
    this.disableSpinButton();
    this.disableBetSelector();
    this.setSpinning(true);
  }

  public destroy(): void {
    this.spinButton.destroy();
    this.betSelector.destroy();
    this.balanceDisplay.destroy();
    this.winDisplay.destroy();
    this.bigWinPopup.destroy();
    this.freeSpinsDisplay.destroy();
    super.destroy({ children: true });
  }
}
