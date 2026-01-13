import * as PIXI from 'pixi.js';
import gsap from 'gsap';
import { GameConfig } from '../config/GameConfig';
import { WinTier, WIN_TIER_THRESHOLDS } from '../types/GameTypes';
import { eventBus } from '../core/EventEmitter';
import { GameEvent } from '../types/EventTypes';

export class BigWinPopup extends PIXI.Container {
  private overlay: PIXI.Graphics;
  private titleText: PIXI.Text;
  private amountText: PIXI.Text;
  private multiplierText: PIXI.Text;
  private particleContainer: PIXI.Container;

  private countAnimation: gsap.core.Timeline | null = null;
  private isShowing = false;

  public onComplete: (() => void) | null = null;

  constructor() {
    super();

    this.overlay = new PIXI.Graphics();
    this.titleText = new PIXI.Text({
      text: 'BIG WIN!',
      style: {
        fontSize: 80,
        fontWeight: 'bold',
        fill: [0xffd700, 0xffaa00],
        stroke: { color: 0x000000, width: 6 },
        dropShadow: {
          color: 0x000000,
          blur: 10,
          distance: 5,
        },
      },
    });
    this.amountText = new PIXI.Text({
      text: '$0.00',
      style: {
        fontSize: 100,
        fontWeight: 'bold',
        fill: 0xffffff,
        stroke: { color: 0x000000, width: 8 },
        dropShadow: {
          color: 0x000000,
          blur: 10,
          distance: 5,
        },
      },
    });
    this.multiplierText = new PIXI.Text({
      text: '0x',
      style: {
        fontSize: 48,
        fontWeight: 'bold',
        fill: 0xffff00,
        stroke: { color: 0x000000, width: 4 },
      },
    });
    this.particleContainer = new PIXI.Container();

    this.addChild(this.overlay);
    this.addChild(this.particleContainer);
    this.addChild(this.titleText);
    this.addChild(this.amountText);
    this.addChild(this.multiplierText);

    this.draw();
    this.visible = false;
  }

  private draw(): void {
    // Dark overlay
    this.overlay.clear();
    this.overlay.rect(0, 0, GameConfig.DESIGN_WIDTH, GameConfig.DESIGN_HEIGHT);
    this.overlay.fill({ color: 0x000000, alpha: 0.7 });

    // Position texts
    const centerX = GameConfig.DESIGN_WIDTH / 2;
    const centerY = GameConfig.DESIGN_HEIGHT / 2;

    this.titleText.anchor.set(0.5);
    this.titleText.x = centerX;
    this.titleText.y = centerY - 120;

    this.amountText.anchor.set(0.5);
    this.amountText.x = centerX;
    this.amountText.y = centerY + 20;

    this.multiplierText.anchor.set(0.5);
    this.multiplierText.x = centerX;
    this.multiplierText.y = centerY + 120;
  }

  public show(amount: number, bet: number): Promise<void> {
    return new Promise((resolve) => {
      if (this.isShowing) {
        resolve();
        return;
      }

      this.isShowing = true;
      this.visible = true;

      const tier = this.getWinTier(amount, bet);
      const multiplier = amount / bet;
      const duration = this.getDurationForTier(tier);

      // Set title based on tier
      this.setTitleForTier(tier);

      // Reset values
      this.amountText.text = '$0.00';
      this.multiplierText.text = '0x';

      eventBus.emit(GameEvent.BIG_WIN_START, { amount, bet, tier });

      // Animation timeline
      this.countAnimation = gsap.timeline({
        onComplete: () => {
          this.finishAnimation(resolve);
        },
      });

      // Intro animation
      this.countAnimation
        .fromTo(
          this.overlay,
          { alpha: 0 },
          { alpha: 0.7, duration: 0.3 }
        )
        .fromTo(
          this.titleText,
          { scale: { x: 0, y: 0 }, alpha: 0 },
          { scale: { x: 1, y: 1 }, alpha: 1, duration: 0.5, ease: 'back.out(2)' },
          '-=0.1'
        )
        .fromTo(
          this.amountText,
          { scale: { x: 0.5, y: 0.5 }, alpha: 0 },
          { scale: { x: 1, y: 1 }, alpha: 1, duration: 0.3 },
          '-=0.2'
        );

      // Count up animation
      const countObj = { value: 0, mult: 0 };
      this.countAnimation.to(
        countObj,
        {
          value: amount,
          mult: multiplier,
          duration: duration * 0.6,
          ease: 'power2.out',
          onUpdate: () => {
            this.amountText.text = `$${(countObj.value / 100).toFixed(2)}`;
            this.multiplierText.text = `${countObj.mult.toFixed(1)}x`;
          },
        },
        '-=0.1'
      );

      // Pulse at final value
      this.countAnimation.to(this.amountText.scale, {
        x: 1.2,
        y: 1.2,
        duration: 0.3,
        yoyo: true,
        repeat: 2,
        ease: 'sine.inOut',
      });

      // Start coin particles
      this.spawnParticles(tier);

      // Auto-complete after duration
      this.countAnimation.to({}, { duration: duration * 0.4 });
    });
  }

  private finishAnimation(resolve: () => void): void {
    gsap.to(this, {
      alpha: 0,
      duration: 0.5,
      onComplete: () => {
        this.visible = false;
        this.alpha = 1;
        this.isShowing = false;
        this.clearParticles();
        eventBus.emit(GameEvent.BIG_WIN_END);
        this.onComplete?.();
        resolve();
      },
    });
  }

  private getWinTier(amount: number, bet: number): WinTier {
    const multiplier = amount / bet;

    if (multiplier >= WIN_TIER_THRESHOLDS[WinTier.LEGENDARY]) return WinTier.LEGENDARY;
    if (multiplier >= WIN_TIER_THRESHOLDS[WinTier.EPIC]) return WinTier.EPIC;
    if (multiplier >= WIN_TIER_THRESHOLDS[WinTier.MEGA]) return WinTier.MEGA;
    if (multiplier >= WIN_TIER_THRESHOLDS[WinTier.BIG]) return WinTier.BIG;
    return WinTier.MEDIUM;
  }

  private setTitleForTier(tier: WinTier): void {
    const titles: Record<WinTier, { text: string; color: number[] }> = {
      [WinTier.NONE]: { text: 'WIN!', color: [0xffffff, 0xcccccc] },
      [WinTier.SMALL]: { text: 'WIN!', color: [0xffffff, 0xcccccc] },
      [WinTier.MEDIUM]: { text: 'NICE WIN!', color: [0x00ff00, 0x00aa00] },
      [WinTier.BIG]: { text: 'BIG WIN!', color: [0xffd700, 0xffaa00] },
      [WinTier.MEGA]: { text: 'MEGA WIN!', color: [0x00ffff, 0x00aaff] },
      [WinTier.EPIC]: { text: 'EPIC WIN!', color: [0xff00ff, 0xaa00ff] },
      [WinTier.LEGENDARY]: { text: 'LEGENDARY!', color: [0xffffff, 0xffd700] },
    };

    const config = titles[tier];
    this.titleText.text = config.text;
    this.titleText.style.fill = config.color;

    // Scale based on tier
    const scales: Record<WinTier, number> = {
      [WinTier.NONE]: 0.8,
      [WinTier.SMALL]: 0.8,
      [WinTier.MEDIUM]: 0.9,
      [WinTier.BIG]: 1,
      [WinTier.MEGA]: 1.1,
      [WinTier.EPIC]: 1.2,
      [WinTier.LEGENDARY]: 1.3,
    };
    this.titleText.scale.set(scales[tier]);
  }

  private getDurationForTier(tier: WinTier): number {
    const durations: Record<WinTier, number> = {
      [WinTier.NONE]: 2,
      [WinTier.SMALL]: 2,
      [WinTier.MEDIUM]: 2.5,
      [WinTier.BIG]: 3,
      [WinTier.MEGA]: 4,
      [WinTier.EPIC]: 5,
      [WinTier.LEGENDARY]: 6,
    };
    return durations[tier];
  }

  private spawnParticles(tier: WinTier): void {
    const particleCounts: Record<WinTier, number> = {
      [WinTier.NONE]: 10,
      [WinTier.SMALL]: 20,
      [WinTier.MEDIUM]: 40,
      [WinTier.BIG]: 60,
      [WinTier.MEGA]: 100,
      [WinTier.EPIC]: 150,
      [WinTier.LEGENDARY]: 200,
    };

    const count = particleCounts[tier];

    for (let i = 0; i < count; i++) {
      this.createCoinParticle(i * 30);
    }
  }

  private createCoinParticle(delay: number): void {
    const particle = new PIXI.Graphics();
    particle.circle(0, 0, 8);
    particle.fill({ color: 0xffd700 });
    particle.stroke({ color: 0xffaa00, width: 2 });

    const startX = Math.random() * GameConfig.DESIGN_WIDTH;
    const startY = -20;
    particle.x = startX;
    particle.y = startY;

    this.particleContainer.addChild(particle);

    gsap.to(particle, {
      y: GameConfig.DESIGN_HEIGHT + 20,
      x: startX + (Math.random() - 0.5) * 200,
      rotation: Math.random() * Math.PI * 4,
      duration: 2 + Math.random(),
      delay: delay / 1000,
      ease: 'power1.in',
      onComplete: () => {
        this.particleContainer.removeChild(particle);
        particle.destroy();
      },
    });
  }

  private clearParticles(): void {
    while (this.particleContainer.children.length > 0) {
      const child = this.particleContainer.children[0];
      this.particleContainer.removeChild(child);
      child.destroy();
    }
  }

  public skip(): void {
    this.countAnimation?.progress(1);
  }

  public isActive(): boolean {
    return this.isShowing;
  }

  public destroy(): void {
    this.countAnimation?.kill();
    this.clearParticles();
    super.destroy({ children: true });
  }
}
