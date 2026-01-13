import * as PIXI from 'pixi.js';
import { GameConfig } from '../config/GameConfig';
import { eventBus } from './EventEmitter';
import { GameEvent } from '../types/EventTypes';

export class Application {
  private static instance: Application;
  public app: PIXI.Application;
  public stage: PIXI.Container;
  private resizeTimeout: number | null = null;
  private scaleFactor = 1;

  private constructor() {
    this.app = new PIXI.Application();
    this.stage = this.app.stage;
  }

  public static getInstance(): Application {
    if (!Application.instance) {
      Application.instance = new Application();
    }
    return Application.instance;
  }

  public async initialize(container: HTMLElement): Promise<void> {
    await this.app.init({
      width: GameConfig.DESIGN_WIDTH,
      height: GameConfig.DESIGN_HEIGHT,
      backgroundColor: GameConfig.COLORS.BACKGROUND_DARK,
      resolution: window.devicePixelRatio || 1,
      autoDensity: true,
      antialias: true,
    });

    container.appendChild(this.app.canvas);

    // Set up resize handling
    window.addEventListener('resize', this.handleResize.bind(this));
    this.handleResize();

    // Enable interaction
    this.app.stage.eventMode = 'static';
    this.app.stage.hitArea = this.app.screen;
  }

  private handleResize(): void {
    // Debounce resize events
    if (this.resizeTimeout) {
      clearTimeout(this.resizeTimeout);
    }

    this.resizeTimeout = window.setTimeout(() => {
      const parent = this.app.canvas.parentElement;
      if (!parent) return;

      const containerWidth = parent.clientWidth;
      const containerHeight = parent.clientHeight;

      // Calculate scale to fit while maintaining aspect ratio
      const scaleX = containerWidth / GameConfig.DESIGN_WIDTH;
      const scaleY = containerHeight / GameConfig.DESIGN_HEIGHT;
      this.scaleFactor = Math.min(scaleX, scaleY);

      // Calculate new dimensions
      const newWidth = GameConfig.DESIGN_WIDTH * this.scaleFactor;
      const newHeight = GameConfig.DESIGN_HEIGHT * this.scaleFactor;

      // Resize the renderer
      this.app.renderer.resize(newWidth, newHeight);

      // Scale the stage
      this.app.stage.scale.set(this.scaleFactor);

      // Center the canvas
      this.app.canvas.style.width = `${newWidth}px`;
      this.app.canvas.style.height = `${newHeight}px`;

      eventBus.emit(GameEvent.GAME_RESIZE, {
        width: newWidth,
        height: newHeight,
        scale: this.scaleFactor,
      });
    }, 100);
  }

  public getScaleFactor(): number {
    return this.scaleFactor;
  }

  public get width(): number {
    return GameConfig.DESIGN_WIDTH;
  }

  public get height(): number {
    return GameConfig.DESIGN_HEIGHT;
  }

  public addChild(child: PIXI.Container): void {
    this.app.stage.addChild(child);
  }

  public removeChild(child: PIXI.Container): void {
    this.app.stage.removeChild(child);
  }

  public get ticker(): PIXI.Ticker {
    return this.app.ticker;
  }

  public destroy(): void {
    window.removeEventListener('resize', this.handleResize.bind(this));
    if (this.resizeTimeout) {
      clearTimeout(this.resizeTimeout);
    }
    this.app.destroy(true, { children: true, texture: true });
  }
}
