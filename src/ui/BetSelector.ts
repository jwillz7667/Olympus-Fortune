import * as PIXI from 'pixi.js';
import gsap from 'gsap';
import { GameConfig } from '../config/GameConfig';
import { eventBus } from '../core/EventEmitter';
import { GameEvent } from '../types/EventTypes';

export class BetSelector extends PIXI.Container {
  private background: PIXI.Graphics;
  private betLabel: PIXI.Text;
  private betValueText: PIXI.Text;
  private decreaseButton: PIXI.Container;
  private increaseButton: PIXI.Container;

  private currentBet: number;
  private isEnabled = true;

  public onBetChange: ((newBet: number) => void) | null = null;

  constructor() {
    super();

    this.currentBet = GameConfig.BETTING.DEFAULT_BET;

    this.background = new PIXI.Graphics();
    this.betLabel = new PIXI.Text({
      text: 'BET',
      style: {
        fontSize: 16,
        fontWeight: 'bold',
        fill: 0xaaaaaa,
      },
    });
    this.betValueText = new PIXI.Text({
      text: this.formatBet(this.currentBet),
      style: {
        fontSize: 28,
        fontWeight: 'bold',
        fill: GameConfig.COLORS.PRIMARY_GOLD,
      },
    });

    this.decreaseButton = this.createButton('-');
    this.increaseButton = this.createButton('+');

    this.addChild(this.background);
    this.addChild(this.betLabel);
    this.addChild(this.betValueText);
    this.addChild(this.decreaseButton);
    this.addChild(this.increaseButton);

    this.drawBackground();
    this.positionElements();

    // Position the container
    this.x = GameConfig.UI.BET_PANEL.x;
    this.y = GameConfig.UI.BET_PANEL.y;
  }

  private drawBackground(): void {
    this.background.clear();
    this.background.roundRect(-100, -35, 200, 70, 10);
    this.background.fill({ color: GameConfig.COLORS.PANEL_BG, alpha: 0.8 });
    this.background.stroke({ color: GameConfig.COLORS.PRIMARY_GOLD, alpha: 0.3, width: 2 });
  }

  private createButton(label: string): PIXI.Container {
    const container = new PIXI.Container();

    const bg = new PIXI.Graphics();
    bg.circle(0, 0, 22);
    bg.fill({ color: 0x333333 });
    bg.stroke({ color: 0x666666, width: 2 });

    const text = new PIXI.Text({
      text: label,
      style: {
        fontSize: 24,
        fontWeight: 'bold',
        fill: 0xffffff,
      },
    });
    text.anchor.set(0.5);
    text.y = -2;

    container.addChild(bg);
    container.addChild(text);

    container.eventMode = 'static';
    container.cursor = 'pointer';
    container.hitArea = new PIXI.Circle(0, 0, 22);

    container.on('pointerdown', () => {
      if (!this.isEnabled) return;
      gsap.to(container.scale, { x: 0.9, y: 0.9, duration: 0.1 });
    });

    container.on('pointerup', () => {
      if (!this.isEnabled) return;
      gsap.to(container.scale, { x: 1, y: 1, duration: 0.1 });

      if (label === '-') {
        this.decreaseBet();
      } else {
        this.increaseBet();
      }
    });

    container.on('pointerupoutside', () => {
      gsap.to(container.scale, { x: 1, y: 1, duration: 0.1 });
    });

    container.on('pointerover', () => {
      if (!this.isEnabled) return;
      (bg as PIXI.Graphics).tint = 0xcccccc;
    });

    container.on('pointerout', () => {
      (bg as PIXI.Graphics).tint = 0xffffff;
    });

    return container;
  }

  private positionElements(): void {
    this.betLabel.anchor.set(0.5);
    this.betLabel.y = -18;

    this.betValueText.anchor.set(0.5);
    this.betValueText.y = 10;

    this.decreaseButton.x = -75;
    this.decreaseButton.y = 0;

    this.increaseButton.x = 75;
    this.increaseButton.y = 0;
  }

  private formatBet(cents: number): string {
    return `$${(cents / 100).toFixed(2)}`;
  }

  public setBet(bet: number): void {
    this.currentBet = bet;
    this.betValueText.text = this.formatBet(bet);

    // Animate value change
    gsap.fromTo(
      this.betValueText.scale,
      { x: 1.2, y: 1.2 },
      { x: 1, y: 1, duration: 0.2, ease: 'back.out' }
    );
  }

  public getBet(): number {
    return this.currentBet;
  }

  private increaseBet(): void {
    const levels = GameConfig.BETTING.BET_LEVELS;
    const currentIndex = levels.indexOf(this.currentBet);

    if (currentIndex < levels.length - 1) {
      const newBet = levels[currentIndex + 1];
      this.setBet(newBet);
      this.onBetChange?.(newBet);
      eventBus.emit(GameEvent.BET_CHANGED, {
        oldBet: this.currentBet,
        newBet,
      });
    }
  }

  private decreaseBet(): void {
    const levels = GameConfig.BETTING.BET_LEVELS;
    const currentIndex = levels.indexOf(this.currentBet);

    if (currentIndex > 0) {
      const newBet = levels[currentIndex - 1];
      this.setBet(newBet);
      this.onBetChange?.(newBet);
      eventBus.emit(GameEvent.BET_CHANGED, {
        oldBet: this.currentBet,
        newBet,
      });
    }
  }

  public enable(): void {
    this.isEnabled = true;
    this.alpha = 1;
    this.decreaseButton.eventMode = 'static';
    this.increaseButton.eventMode = 'static';
  }

  public disable(): void {
    this.isEnabled = false;
    this.alpha = 0.6;
    this.decreaseButton.eventMode = 'none';
    this.increaseButton.eventMode = 'none';
  }

  public destroy(): void {
    super.destroy({ children: true });
  }
}
