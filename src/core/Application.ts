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
  private initialized = false;

  private constructor() {
    // In v7, we pass options to constructor but don't create until initialize
    this.app = null!;
    this.stage = null!;
  }

  public static getInstance(): Application {
    if (!Application.instance) {
      Application.instance = new Application();
    }
    return Application.instance;
  }

  public async initialize(container: HTMLElement): Promise<void> {
    // In PixiJS v7, options are passed to the constructor
    this.app = new PIXI.Application({
      width: GameConfig.DESIGN_WIDTH,
      height: GameConfig.DESIGN_HEIGHT,
      backgroundColor: GameConfig.COLORS.BACKGROUND_DARK,
      resolution: window.devicePixelRatio || 1,
      autoDensity: true,
      antialias: true,
    });

    this.stage = this.app.stage;

    // In v7, use .view instead of .canvas
    container.appendChild(this.app.view as HTMLCanvasElement);

    // Set up resize handling
    window.addEventListener('resize', this.handleResize.bind(this));
    this.handleResize();

    // Enable interaction
    this.app.stage.eventMode = 'static';
    this.app.stage.hitArea = this.app.screen;

    this.initialized = true;
  }

  private handleResize(): void {
    if (!this.initialized) return;

    // Debounce resize events
    if (this.resizeTimeout) {
      clearTimeout(this.resizeTimeout);
    }

    this.resizeTimeout = window.setTimeout(() => {
      const view = this.app.view as HTMLCanvasElement;
      const parent = view.parentElement;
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
      view.style.width = `${newWidth}px`;
      view.style.height = `${newHeight}px`;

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
