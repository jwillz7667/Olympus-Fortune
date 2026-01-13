import * as PIXI from 'pixi.js';
import gsap from 'gsap';
import { GameConfig } from '../config/GameConfig';
import { eventBus } from '../core/EventEmitter';
import { GameEvent } from '../types/EventTypes';

export type SpinButtonState = 'idle' | 'hover' | 'pressed' | 'disabled' | 'spinning';

export class SpinButton extends PIXI.Container {
  private background: PIXI.Graphics;
  private innerCircle: PIXI.Graphics;
  private playIcon: PIXI.Graphics;
  private stopIcon: PIXI.Graphics;
  private glowEffect: PIXI.Graphics;

  private _state: SpinButtonState = 'idle';
  private isSpinning = false;
  private pulseAnimation: gsap.core.Tween | null = null;

  public onSpin: (() => void) | null = null;

  constructor() {
    super();

    // Create graphics
    this.glowEffect = new PIXI.Graphics();
    this.background = new PIXI.Graphics();
    this.innerCircle = new PIXI.Graphics();
    this.playIcon = new PIXI.Graphics();
    this.stopIcon = new PIXI.Graphics();

    this.addChild(this.glowEffect);
    this.addChild(this.background);
    this.addChild(this.innerCircle);
    this.addChild(this.playIcon);
    this.addChild(this.stopIcon);

    this.drawButton();
    this.setupInteraction();
    this.startIdleAnimation();

    // Position
    this.x = GameConfig.UI.SPIN_BUTTON.x;
    this.y = GameConfig.UI.SPIN_BUTTON.y;
  }

  private drawButton(): void {
    const size = 100;
    const halfSize = size / 2;

    // Glow effect
    this.glowEffect.clear();
    this.glowEffect.beginFill(GameConfig.COLORS.BUTTON_GREEN, 0.3);
    this.glowEffect.drawCircle(0, 0, halfSize + 10);
    this.glowEffect.endFill();
    this.glowEffect.alpha = 0.5;

    // Background
    this.background.clear();
    this.background.beginFill(GameConfig.COLORS.BUTTON_GREEN);
    this.background.drawCircle(0, 0, halfSize);
    this.background.endFill();

    // Inner circle
    this.innerCircle.clear();
    this.innerCircle.beginFill(0x388e3c);
    this.innerCircle.drawCircle(0, 0, halfSize - 8);
    this.innerCircle.endFill();

    // Play icon (triangle)
    this.playIcon.clear();
    this.playIcon.beginFill(0xffffff);
    this.playIcon.moveTo(-12, -18);
    this.playIcon.lineTo(18, 0);
    this.playIcon.lineTo(-12, 18);
    this.playIcon.closePath();
    this.playIcon.endFill();

    // Stop icon (square) - hidden initially
    this.stopIcon.clear();
    this.stopIcon.beginFill(0xffffff);
    this.stopIcon.drawRect(-12, -12, 24, 24);
    this.stopIcon.endFill();
    this.stopIcon.visible = false;
  }

  private setupInteraction(): void {
    this.eventMode = 'static';
    this.cursor = 'pointer';
    this.hitArea = new PIXI.Circle(0, 0, 50);

    this.on('pointerdown', this.handlePointerDown, this);
    this.on('pointerup', this.handlePointerUp, this);
    this.on('pointerupoutside', this.handlePointerUp, this);
    this.on('pointerover', this.handlePointerOver, this);
    this.on('pointerout', this.handlePointerOut, this);
  }

  private handlePointerDown(): void {
    if (this._state === 'disabled') return;

    this.setState('pressed');
    gsap.to(this.scale, { x: 0.95, y: 0.95, duration: 0.1 });
  }

  private handlePointerUp(): void {
    if (this._state === 'disabled') return;

    gsap.to(this.scale, { x: 1, y: 1, duration: 0.1 });

    if (this._state === 'pressed') {
      this.setState('idle');
      this.onSpin?.();
      eventBus.emit(GameEvent.SPIN_REQUESTED);
    }
  }

  private handlePointerOver(): void {
    if (this._state === 'disabled' || this._state === 'pressed') return;
    this.setState('hover');
  }

  private handlePointerOut(): void {
    if (this._state === 'disabled' || this._state === 'pressed') return;
    this.setState('idle');
  }

  public setState(state: SpinButtonState): void {
    this._state = state;
    this.updateVisuals();
  }

  public get state(): SpinButtonState {
    return this._state;
  }

  private updateVisuals(): void {
    switch (this._state) {
      case 'idle':
        this.background.tint = 0xffffff;
        this.alpha = 1;
        this.cursor = 'pointer';
        this.playIcon.visible = !this.isSpinning;
        this.stopIcon.visible = this.isSpinning;
        break;

      case 'hover':
        this.background.tint = 0xccffcc;
        this.alpha = 1;
        this.cursor = 'pointer';
        break;

      case 'pressed':
        this.background.tint = 0x99cc99;
        this.alpha = 1;
        break;

      case 'disabled':
        this.background.tint = 0x666666;
        this.alpha = 0.6;
        this.cursor = 'not-allowed';
        break;

      case 'spinning':
        this.background.tint = 0xff8888;
        this.alpha = 1;
        this.cursor = 'pointer';
        this.playIcon.visible = false;
        this.stopIcon.visible = true;
        break;
    }
  }

  private startIdleAnimation(): void {
    this.pulseAnimation = gsap.to(this.glowEffect, {
      alpha: 0.8,
      duration: 1,
      yoyo: true,
      repeat: -1,
      ease: 'sine.inOut',
    });
  }

  public setSpinning(spinning: boolean): void {
    this.isSpinning = spinning;

    if (spinning) {
      this.setState('spinning');
      this.pulseAnimation?.pause();
    } else {
      this.setState('idle');
      this.pulseAnimation?.resume();
    }
  }

  public enable(): void {
    this.setState('idle');
    this.eventMode = 'static';
  }

  public disable(): void {
    this.setState('disabled');
    this.eventMode = 'none';
  }

  public destroy(): void {
    this.pulseAnimation?.kill();
    this.off('pointerdown', this.handlePointerDown, this);
    this.off('pointerup', this.handlePointerUp, this);
    this.off('pointerupoutside', this.handlePointerUp, this);
    this.off('pointerover', this.handlePointerOver, this);
    this.off('pointerout', this.handlePointerOut, this);
    super.destroy({ children: true });
  }
}
