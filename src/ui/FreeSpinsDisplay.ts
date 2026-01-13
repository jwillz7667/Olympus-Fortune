import * as PIXI from 'pixi.js';
import gsap from 'gsap';
import { GameConfig } from '../config/GameConfig';

export class FreeSpinsDisplay extends PIXI.Container {
  private background: PIXI.Graphics;
  private titleText: PIXI.Text;
  private spinsText: PIXI.Text;
  private multiplierLabel: PIXI.Text;
  private multiplierValue: PIXI.Text;

  private spinsRemaining: number = 0;
  private totalSpins: number = 0;
  private currentMultiplier: number = 1;

  constructor() {
    super();

    this.background = new PIXI.Graphics();
    this.titleText = new PIXI.Text({
      text: 'FREE SPINS',
      style: {
        fontSize: 20,
        fontWeight: 'bold',
        fill: 0x00ffff,
      },
    });
    this.spinsText = new PIXI.Text({
      text: '0 / 0',
      style: {
        fontSize: 36,
        fontWeight: 'bold',
        fill: 0xffffff,
      },
    });
    this.multiplierLabel = new PIXI.Text({
      text: 'MULTIPLIER',
      style: {
        fontSize: 14,
        fontWeight: 'bold',
        fill: 0xaaaaaa,
      },
    });
    this.multiplierValue = new PIXI.Text({
      text: '1x',
      style: {
        fontSize: 48,
        fontWeight: 'bold',
        fill: GameConfig.COLORS.PRIMARY_GOLD,
      },
    });

    this.addChild(this.background);
    this.addChild(this.titleText);
    this.addChild(this.spinsText);
    this.addChild(this.multiplierLabel);
    this.addChild(this.multiplierValue);

    this.draw();
    this.visible = false;

    // Position
    this.x = GameConfig.UI.FREE_SPINS_COUNTER.x;
    this.y = GameConfig.UI.FREE_SPINS_COUNTER.y;
  }

  private draw(): void {
    this.background.clear();
    this.background.roundRect(-150, -50, 300, 180, 15);
    this.background.fill({ color: 0x0a0a2e, alpha: 0.95 });
    this.background.stroke({ color: 0x00ffff, width: 3 });

    this.titleText.anchor.set(0.5);
    this.titleText.y = -30;

    this.spinsText.anchor.set(0.5);
    this.spinsText.y = 10;

    this.multiplierLabel.anchor.set(0.5);
    this.multiplierLabel.y = 55;

    this.multiplierValue.anchor.set(0.5);
    this.multiplierValue.y = 95;
  }

  public show(totalSpins: number): void {
    this.totalSpins = totalSpins;
    this.spinsRemaining = totalSpins;
    this.currentMultiplier = 1;
    this.updateDisplay();

    this.visible = true;
    gsap.fromTo(
      this,
      { alpha: 0, y: GameConfig.UI.FREE_SPINS_COUNTER.y - 50 },
      {
        alpha: 1,
        y: GameConfig.UI.FREE_SPINS_COUNTER.y,
        duration: 0.5,
        ease: 'back.out',
      }
    );
  }

  public hide(): void {
    gsap.to(this, {
      alpha: 0,
      y: GameConfig.UI.FREE_SPINS_COUNTER.y - 50,
      duration: 0.3,
      onComplete: () => {
        this.visible = false;
      },
    });
  }

  public setSpinsRemaining(remaining: number): void {
    this.spinsRemaining = remaining;
    this.updateDisplay();

    // Animate spin count change
    gsap.fromTo(
      this.spinsText.scale,
      { x: 1.3, y: 1.3 },
      { x: 1, y: 1, duration: 0.3, ease: 'back.out' }
    );
  }

  public addSpins(count: number): void {
    this.totalSpins += count;
    this.spinsRemaining += count;
    this.updateDisplay();

    // Flash animation for retrigger
    gsap.fromTo(
      this.spinsText,
      { tint: 0x00ff00 },
      { tint: 0xffffff, duration: 0.5 }
    );

    gsap.fromTo(
      this.spinsText.scale,
      { x: 1.5, y: 1.5 },
      { x: 1, y: 1, duration: 0.4, ease: 'back.out' }
    );
  }

  public setMultiplier(value: number): void {
    const previousValue = this.currentMultiplier;
    this.currentMultiplier = value;
    this.multiplierValue.text = `${value}x`;

    if (value > previousValue) {
      // Animate multiplier increase
      gsap.fromTo(
        this.multiplierValue.scale,
        { x: 1.5, y: 1.5 },
        { x: 1, y: 1, duration: 0.4, ease: 'elastic.out(1, 0.5)' }
      );

      gsap.fromTo(
        this.multiplierValue,
        { tint: 0xffff00 },
        { tint: 0xffffff, duration: 0.5 }
      );

      // Pulse the glow
      gsap.to(this.background, {
        alpha: 1,
        duration: 0.1,
        yoyo: true,
        repeat: 3,
      });
    }
  }

  public addToMultiplier(value: number): void {
    this.setMultiplier(this.currentMultiplier + value);
  }

  public getMultiplier(): number {
    return this.currentMultiplier;
  }

  private updateDisplay(): void {
    const used = this.totalSpins - this.spinsRemaining;
    this.spinsText.text = `${this.spinsRemaining} / ${this.totalSpins}`;
  }

  public reset(): void {
    this.spinsRemaining = 0;
    this.totalSpins = 0;
    this.currentMultiplier = 1;
    this.multiplierValue.text = '1x';
    this.updateDisplay();
  }

  public destroy(): void {
    super.destroy({ children: true });
  }
}
