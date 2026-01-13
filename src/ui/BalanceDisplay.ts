import * as PIXI from 'pixi.js';
import gsap from 'gsap';
import { GameConfig } from '../config/GameConfig';
import { eventBus } from '../core/EventEmitter';
import { GameEvent, BalanceChangedPayload } from '../types/EventTypes';

export class BalanceDisplay extends PIXI.Container {
  private background: PIXI.Graphics;
  private label: PIXI.Text;
  private valueText: PIXI.Text;
  private currentBalance: number;
  private displayedBalance: number;
  private countAnimation: gsap.core.Tween | null = null;

  constructor() {
    super();

    this.currentBalance = GameConfig.BETTING.DEFAULT_BALANCE;
    this.displayedBalance = this.currentBalance;

    this.background = new PIXI.Graphics();
    this.label = new PIXI.Text({
      text: 'BALANCE',
      style: {
        fontSize: 14,
        fontWeight: 'bold',
        fill: 0xaaaaaa,
      },
    });
    this.valueText = new PIXI.Text({
      text: this.formatCurrency(this.currentBalance),
      style: {
        fontSize: 26,
        fontWeight: 'bold',
        fill: 0xffffff,
      },
    });

    this.addChild(this.background);
    this.addChild(this.label);
    this.addChild(this.valueText);

    this.draw();
    this.setupEventListeners();

    // Position
    this.x = GameConfig.UI.BALANCE_PANEL.x;
    this.y = GameConfig.UI.BALANCE_PANEL.y;
  }

  private draw(): void {
    this.background.clear();
    this.background.roundRect(0, 0, 180, 60, 8);
    this.background.fill({ color: GameConfig.COLORS.PANEL_BG, alpha: 0.8 });
    this.background.stroke({ color: GameConfig.COLORS.PRIMARY_GOLD, alpha: 0.3, width: 2 });

    this.label.x = 90;
    this.label.y = 8;
    this.label.anchor.set(0.5, 0);

    this.valueText.x = 90;
    this.valueText.y = 35;
    this.valueText.anchor.set(0.5, 0.5);
  }

  private setupEventListeners(): void {
    eventBus.on<BalanceChangedPayload>(GameEvent.BALANCE_CHANGED, (payload) => {
      this.setBalance(payload.newBalance, true);
    });
  }

  private formatCurrency(cents: number): string {
    return `$${(cents / 100).toFixed(2)}`;
  }

  public setBalance(balance: number, animate = false): void {
    const previousBalance = this.currentBalance;
    this.currentBalance = balance;

    if (animate && previousBalance !== balance) {
      // Stop any existing animation
      this.countAnimation?.kill();

      // Animate the count up/down
      const obj = { value: this.displayedBalance };
      this.countAnimation = gsap.to(obj, {
        value: balance,
        duration: 0.5,
        ease: 'power2.out',
        onUpdate: () => {
          this.displayedBalance = Math.round(obj.value);
          this.valueText.text = this.formatCurrency(this.displayedBalance);
        },
        onComplete: () => {
          this.displayedBalance = balance;
          this.valueText.text = this.formatCurrency(balance);
        },
      });

      // Flash effect
      if (balance > previousBalance) {
        gsap.fromTo(
          this.valueText,
          { tint: 0x00ff00 },
          { tint: 0xffffff, duration: 0.5 }
        );
      } else {
        gsap.fromTo(
          this.valueText,
          { tint: 0xff6666 },
          { tint: 0xffffff, duration: 0.3 }
        );
      }
    } else {
      this.displayedBalance = balance;
      this.valueText.text = this.formatCurrency(balance);
    }
  }

  public getBalance(): number {
    return this.currentBalance;
  }

  public destroy(): void {
    this.countAnimation?.kill();
    eventBus.off(GameEvent.BALANCE_CHANGED, () => {});
    super.destroy({ children: true });
  }
}
