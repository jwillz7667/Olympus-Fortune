import * as PIXI from 'pixi.js';
import gsap from 'gsap';
import { GameConfig } from '../config/GameConfig';
import { WinTier, WIN_TIER_THRESHOLDS } from '../types/GameTypes';

export class WinDisplay extends PIXI.Container {
  private background: PIXI.Graphics;
  private label: PIXI.Text;
  private valueText: PIXI.Text;
  private currentWin: number = 0;
  private displayedWin: number = 0;
  private countAnimation: gsap.core.Tween | null = null;
  private pulseAnimation: gsap.core.Tween | null = null;

  constructor() {
    super();

    this.background = new PIXI.Graphics();
    this.label = new PIXI.Text({
      text: 'WIN',
      style: {
        fontSize: 14,
        fontWeight: 'bold',
        fill: 0xaaaaaa,
      },
    });
    this.valueText = new PIXI.Text({
      text: '$0.00',
      style: {
        fontSize: 32,
        fontWeight: 'bold',
        fill: GameConfig.COLORS.PRIMARY_GOLD,
      },
    });

    this.addChild(this.background);
    this.addChild(this.label);
    this.addChild(this.valueText);

    this.draw();
    this.visible = false;

    // Position
    this.x = GameConfig.UI.WIN_PANEL.x;
    this.y = GameConfig.UI.WIN_PANEL.y;
  }

  private draw(): void {
    this.background.clear();
    this.background.roundRect(-120, -35, 240, 70, 10);
    this.background.fill({ color: GameConfig.COLORS.PANEL_BG, alpha: 0.9 });
    this.background.stroke({ color: GameConfig.COLORS.PRIMARY_GOLD, width: 3 });

    this.label.anchor.set(0.5);
    this.label.y = -18;

    this.valueText.anchor.set(0.5);
    this.valueText.y = 10;
  }

  private formatCurrency(cents: number): string {
    return `$${(cents / 100).toFixed(2)}`;
  }

  public show(): void {
    this.visible = true;
    gsap.fromTo(
      this,
      { alpha: 0, scale: { x: 0.8, y: 0.8 } },
      { alpha: 1, scale: { x: 1, y: 1 }, duration: 0.3, ease: 'back.out' }
    );
  }

  public hide(): void {
    gsap.to(this, {
      alpha: 0,
      scale: { x: 0.8, y: 0.8 },
      duration: 0.2,
      onComplete: () => {
        this.visible = false;
        this.reset();
      },
    });
  }

  public setWin(amount: number, bet: number, animate = true): void {
    this.currentWin = amount;

    if (amount > 0) {
      this.show();
    }

    if (animate && amount > 0) {
      // Kill existing animations
      this.countAnimation?.kill();
      this.pulseAnimation?.kill();

      // Animate count up
      const obj = { value: this.displayedWin };
      const duration = Math.min(2, Math.max(0.5, amount / bet / 10));

      this.countAnimation = gsap.to(obj, {
        value: amount,
        duration,
        ease: 'power2.out',
        onUpdate: () => {
          this.displayedWin = Math.round(obj.value);
          this.valueText.text = this.formatCurrency(this.displayedWin);
        },
        onComplete: () => {
          this.displayedWin = amount;
          this.valueText.text = this.formatCurrency(amount);
          this.startWinPulse(amount, bet);
        },
      });

      // Scale animation during count
      gsap.fromTo(
        this.valueText.scale,
        { x: 1, y: 1 },
        {
          x: 1.1,
          y: 1.1,
          duration: duration * 0.5,
          yoyo: true,
          repeat: 1,
          ease: 'sine.inOut',
        }
      );
    } else {
      this.displayedWin = amount;
      this.valueText.text = this.formatCurrency(amount);
    }
  }

  public addToWin(amount: number, bet: number): void {
    const newTotal = this.currentWin + amount;
    this.setWin(newTotal, bet, true);
  }

  private startWinPulse(amount: number, bet: number): void {
    const tier = this.getWinTier(amount, bet);

    // Color based on tier
    let color = GameConfig.COLORS.PRIMARY_GOLD;
    let pulseScale = 1.05;

    switch (tier) {
      case WinTier.BIG:
        color = 0x00ff00;
        pulseScale = 1.1;
        break;
      case WinTier.MEGA:
        color = 0x00ffff;
        pulseScale = 1.15;
        break;
      case WinTier.EPIC:
        color = 0xff00ff;
        pulseScale = 1.2;
        break;
      case WinTier.LEGENDARY:
        color = 0xffffff;
        pulseScale = 1.25;
        break;
    }

    this.valueText.style.fill = color;

    // Pulse animation
    this.pulseAnimation = gsap.to(this.valueText.scale, {
      x: pulseScale,
      y: pulseScale,
      duration: 0.4,
      yoyo: true,
      repeat: -1,
      ease: 'sine.inOut',
    });
  }

  private getWinTier(amount: number, bet: number): WinTier {
    const multiplier = amount / bet;

    if (multiplier >= WIN_TIER_THRESHOLDS[WinTier.LEGENDARY]) return WinTier.LEGENDARY;
    if (multiplier >= WIN_TIER_THRESHOLDS[WinTier.EPIC]) return WinTier.EPIC;
    if (multiplier >= WIN_TIER_THRESHOLDS[WinTier.MEGA]) return WinTier.MEGA;
    if (multiplier >= WIN_TIER_THRESHOLDS[WinTier.BIG]) return WinTier.BIG;
    if (multiplier >= WIN_TIER_THRESHOLDS[WinTier.MEDIUM]) return WinTier.MEDIUM;
    if (multiplier >= WIN_TIER_THRESHOLDS[WinTier.SMALL]) return WinTier.SMALL;
    return WinTier.NONE;
  }

  public reset(): void {
    this.countAnimation?.kill();
    this.pulseAnimation?.kill();
    this.currentWin = 0;
    this.displayedWin = 0;
    this.valueText.text = '$0.00';
    this.valueText.style.fill = GameConfig.COLORS.PRIMARY_GOLD;
    this.valueText.scale.set(1);
  }

  public getCurrentWin(): number {
    return this.currentWin;
  }

  public destroy(): void {
    this.countAnimation?.kill();
    this.pulseAnimation?.kill();
    super.destroy({ children: true });
  }
}
