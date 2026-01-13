import * as PIXI from 'pixi.js';
import { SymbolType } from '../types/SymbolTypes';
import { SymbolConfig } from '../config/SymbolConfig';
import { GameConfig } from '../config/GameConfig';

export interface LoadProgress {
  loaded: number;
  total: number;
  progress: number;
}

export class AssetLoader {
  private static instance: AssetLoader;
  private textures: Map<string, PIXI.Texture> = new Map();
  private isLoaded = false;
  private loadingPromise: Promise<void> | null = null;

  private constructor() {}

  public static getInstance(): AssetLoader {
    if (!AssetLoader.instance) {
      AssetLoader.instance = new AssetLoader();
    }
    return AssetLoader.instance;
  }

  public async loadAssets(
    onProgress?: (progress: LoadProgress) => void
  ): Promise<void> {
    if (this.isLoaded) return;
    if (this.loadingPromise) return this.loadingPromise;

    this.loadingPromise = this.doLoad(onProgress);
    return this.loadingPromise;
  }

  private async doLoad(
    onProgress?: (progress: LoadProgress) => void
  ): Promise<void> {
    const totalAssets = 15; // Symbols + UI elements
    let loadedAssets = 0;

    const updateProgress = () => {
      loadedAssets++;
      onProgress?.({
        loaded: loadedAssets,
        total: totalAssets,
        progress: loadedAssets / totalAssets,
      });
    };

    // Generate symbol textures programmatically
    for (const symbolType of Object.values(SymbolType)) {
      const texture = this.createSymbolTexture(symbolType);
      this.textures.set(`symbol_${symbolType}`, texture);
      updateProgress();
    }

    // Generate UI textures
    this.textures.set('spin_button', this.createSpinButtonTexture());
    updateProgress();

    this.textures.set('button_plus', this.createPlusMinusButtonTexture(true));
    updateProgress();

    this.textures.set('button_minus', this.createPlusMinusButtonTexture(false));
    updateProgress();

    this.textures.set('panel_bg', this.createPanelTexture());
    updateProgress();

    this.textures.set('multiplier_badge', this.createMultiplierBadgeTexture());
    updateProgress();

    this.isLoaded = true;
  }

  private createSymbolTexture(type: SymbolType): PIXI.Texture {
    const size = GameConfig.GRID.SYMBOL_WIDTH;
    const config = SymbolConfig[type];
    const graphics = new PIXI.Graphics();

    // Background circle or shape
    graphics.beginFill(0x1a1a2e);
    graphics.drawCircle(size / 2, size / 2, size / 2 - 4);
    graphics.endFill();
    graphics.lineStyle(3, config.color);
    graphics.drawCircle(size / 2, size / 2, size / 2 - 4);

    // Inner design based on symbol type
    switch (type) {
      case SymbolType.ZEUS:
        this.drawZeusSymbol(graphics, size, config.color);
        break;
      case SymbolType.CROWN:
        this.drawCrownSymbol(graphics, size, config.color);
        break;
      case SymbolType.RING:
        this.drawRingSymbol(graphics, size, config.color);
        break;
      case SymbolType.HOURGLASS:
        this.drawHourglassSymbol(graphics, size, config.color);
        break;
      case SymbolType.GOBLET:
        this.drawGobletSymbol(graphics, size, config.color);
        break;
      case SymbolType.RED_GEM:
      case SymbolType.PURPLE_GEM:
      case SymbolType.GREEN_GEM:
      case SymbolType.BLUE_GEM:
        this.drawGemSymbol(graphics, size, config.color);
        break;
      case SymbolType.SCATTER:
        this.drawScatterSymbol(graphics, size, config.color);
        break;
    }

    // Fallback: return a simple colored texture
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = `#${config.color.toString(16).padStart(6, '0')}`;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2 - 4, 0, Math.PI * 2);
    ctx.fill();
    return PIXI.Texture.from(canvas);
  }

  private drawZeusSymbol(g: PIXI.Graphics, size: number, color: number): void {
    const cx = size / 2;
    const cy = size / 2;

    // Lightning bolt
    g.beginFill(color);
    g.moveTo(cx - 15, cy - 30);
    g.lineTo(cx + 10, cy - 5);
    g.lineTo(cx, cy - 5);
    g.lineTo(cx + 15, cy + 30);
    g.lineTo(cx - 10, cy + 5);
    g.lineTo(cx, cy + 5);
    g.closePath();
    g.endFill();

    // Glow effect
    g.beginFill(color, 0.3);
    g.drawCircle(cx, cy, 25);
    g.endFill();
  }

  private drawCrownSymbol(g: PIXI.Graphics, size: number, color: number): void {
    const cx = size / 2;
    const cy = size / 2;

    // Crown shape
    g.beginFill(color);
    g.moveTo(cx - 35, cy + 15);
    g.lineTo(cx - 35, cy - 10);
    g.lineTo(cx - 20, cy + 5);
    g.lineTo(cx, cy - 25);
    g.lineTo(cx + 20, cy + 5);
    g.lineTo(cx + 35, cy - 10);
    g.lineTo(cx + 35, cy + 15);
    g.closePath();
    g.endFill();

    // Gems on crown
    g.beginFill(0xff4444);
    g.drawCircle(cx - 20, cy - 5, 5);
    g.endFill();
    g.beginFill(0x4444ff);
    g.drawCircle(cx, cy - 15, 6);
    g.endFill();
    g.beginFill(0x44ff44);
    g.drawCircle(cx + 20, cy - 5, 5);
    g.endFill();
  }

  private drawRingSymbol(g: PIXI.Graphics, size: number, color: number): void {
    const cx = size / 2;
    const cy = size / 2;

    // Outer ring
    g.lineStyle(8, color);
    g.drawCircle(cx, cy, 30);
    g.lineStyle(0);

    // Gem on top
    g.beginFill(0x00ffff);
    g.moveTo(cx, cy - 35);
    g.lineTo(cx - 12, cy - 20);
    g.lineTo(cx, cy - 10);
    g.lineTo(cx + 12, cy - 20);
    g.closePath();
    g.endFill();
  }

  private drawHourglassSymbol(g: PIXI.Graphics, size: number, color: number): void {
    const cx = size / 2;
    const cy = size / 2;

    // Top triangle
    g.beginFill(color, 0.7);
    g.moveTo(cx - 25, cy - 30);
    g.lineTo(cx + 25, cy - 30);
    g.lineTo(cx, cy);
    g.closePath();
    g.endFill();

    // Bottom triangle
    g.beginFill(color);
    g.moveTo(cx - 25, cy + 30);
    g.lineTo(cx + 25, cy + 30);
    g.lineTo(cx, cy);
    g.closePath();
    g.endFill();

    // Frame
    g.beginFill(0x8b4513);
    g.drawRect(cx - 28, cy - 33, 56, 6);
    g.drawRect(cx - 28, cy + 27, 56, 6);
    g.endFill();
  }

  private drawGobletSymbol(g: PIXI.Graphics, size: number, color: number): void {
    const cx = size / 2;
    const cy = size / 2;

    // Cup
    g.beginFill(color);
    g.moveTo(cx - 25, cy - 25);
    g.lineTo(cx - 20, cy + 10);
    g.lineTo(cx + 20, cy + 10);
    g.lineTo(cx + 25, cy - 25);
    g.closePath();
    g.endFill();

    // Stem
    g.beginFill(color);
    g.drawRect(cx - 5, cy + 10, 10, 15);
    g.endFill();

    // Base
    g.beginFill(color);
    g.drawEllipse(cx, cy + 28, 18, 6);
    g.endFill();
  }

  private drawGemSymbol(g: PIXI.Graphics, size: number, color: number): void {
    const cx = size / 2;
    const cy = size / 2;

    // Diamond shape
    g.beginFill(color);
    g.moveTo(cx, cy - 35);
    g.lineTo(cx + 30, cy);
    g.lineTo(cx, cy + 35);
    g.lineTo(cx - 30, cy);
    g.closePath();
    g.endFill();

    // Facets
    g.lineStyle(2, 0xffffff, 0.3);
    g.moveTo(cx, cy - 35);
    g.lineTo(cx, cy + 35);

    g.moveTo(cx - 30, cy);
    g.lineTo(cx + 30, cy);
    g.lineStyle(0);

    // Shine
    g.beginFill(0xffffff, 0.4);
    g.drawCircle(cx - 10, cy - 10, 8);
    g.endFill();
  }

  private drawScatterSymbol(g: PIXI.Graphics, size: number, color: number): void {
    const cx = size / 2;
    const cy = size / 2;

    // Glowing orb background
    g.beginFill(color, 0.3);
    g.drawCircle(cx, cy, 35);
    g.endFill();

    g.beginFill(color, 0.5);
    g.drawCircle(cx, cy, 28);
    g.endFill();

    // Lightning bolts around
    g.lineStyle(2, 0xffff00);
    for (let i = 0; i < 4; i++) {
      const angle = (i * Math.PI) / 2;
      const x = cx + Math.cos(angle) * 20;
      const y = cy + Math.sin(angle) * 20;

      g.moveTo(x, y - 8);
      g.lineTo(x + 4, y);
      g.lineTo(x, y);
      g.lineTo(x + 4, y + 8);
    }
    g.lineStyle(0);

    // Center text "SCATTER"
    // Note: Text would be added separately in the actual symbol sprite
    g.beginFill(0xffff00);
    g.drawCircle(cx, cy, 15);
    g.endFill();
  }

  private createSpinButtonTexture(): PIXI.Texture {
    const size = 120;
    const graphics = new PIXI.Graphics();

    // Outer glow
    graphics.beginFill(0x4caf50, 0.3);
    graphics.drawCircle(size / 2, size / 2, size / 2);
    graphics.endFill();

    // Main button
    graphics.beginFill(0x4caf50);
    graphics.drawCircle(size / 2, size / 2, size / 2 - 8);
    graphics.endFill();

    // Inner circle
    graphics.beginFill(0x388e3c);
    graphics.drawCircle(size / 2, size / 2, size / 2 - 15);
    graphics.endFill();

    // Play triangle
    graphics.beginFill(0xffffff);
    graphics.moveTo(size / 2 - 15, size / 2 - 20);
    graphics.lineTo(size / 2 + 20, size / 2);
    graphics.lineTo(size / 2 - 15, size / 2 + 20);
    graphics.closePath();
    graphics.endFill();

    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    return PIXI.Texture.from(canvas);
  }

  private createPlusMinusButtonTexture(isPlus: boolean): PIXI.Texture {
    const size = 50;
    const graphics = new PIXI.Graphics();

    graphics.beginFill(0x333333);
    graphics.drawCircle(size / 2, size / 2, size / 2 - 2);
    graphics.endFill();
    graphics.lineStyle(2, 0x666666);
    graphics.drawCircle(size / 2, size / 2, size / 2 - 2);
    graphics.lineStyle(0);

    // Plus or minus
    graphics.beginFill(0xffffff);
    graphics.drawRect(size / 2 - 12, size / 2 - 2, 24, 4);
    graphics.endFill();

    if (isPlus) {
      graphics.beginFill(0xffffff);
      graphics.drawRect(size / 2 - 2, size / 2 - 12, 4, 24);
      graphics.endFill();
    }

    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    return PIXI.Texture.from(canvas);
  }

  private createPanelTexture(): PIXI.Texture {
    const width = 200;
    const height = 60;
    const graphics = new PIXI.Graphics();

    graphics.beginFill(0x0a0a1a, 0.8);
    graphics.drawRoundedRect(0, 0, width, height, 10);
    graphics.endFill();
    graphics.lineStyle(2, 0xffd700, 0.5);
    graphics.drawRoundedRect(0, 0, width, height, 10);

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return PIXI.Texture.from(canvas);
  }

  private createMultiplierBadgeTexture(): PIXI.Texture {
    const size = 60;
    const graphics = new PIXI.Graphics();

    // Glow
    graphics.beginFill(0xffd700, 0.5);
    graphics.drawCircle(size / 2, size / 2, size / 2);
    graphics.endFill();

    // Badge
    graphics.beginFill(0x1a1a2e);
    graphics.drawCircle(size / 2, size / 2, size / 2 - 5);
    graphics.endFill();
    graphics.lineStyle(3, 0xffd700);
    graphics.drawCircle(size / 2, size / 2, size / 2 - 5);

    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    return PIXI.Texture.from(canvas);
  }

  public getTexture(key: string): PIXI.Texture {
    const texture = this.textures.get(key);
    if (!texture) {
      console.warn(`Texture not found: ${key}`);
      return PIXI.Texture.WHITE;
    }
    return texture;
  }

  public getSymbolTexture(type: SymbolType): PIXI.Texture {
    return this.getTexture(`symbol_${type}`);
  }

  public hasTexture(key: string): boolean {
    return this.textures.has(key);
  }

  public isAssetsLoaded(): boolean {
    return this.isLoaded;
  }
}
