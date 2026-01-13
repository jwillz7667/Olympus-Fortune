import * as PIXI from 'pixi.js';
import { SymbolType, GridPosition } from '../types/SymbolTypes';
import { SymbolConfig } from '../config/SymbolConfig';
import { GameConfig } from '../config/GameConfig';

export type SymbolState = 'idle' | 'spinning' | 'landing' | 'winning' | 'removing';

export class Symbol extends PIXI.Container {
  private static idCounter = 0;

  public readonly id: string;
  private _type: SymbolType;
  private _gridPos: GridPosition;
  private _state: SymbolState;
  private _isWinning: boolean;
  private _multiplierValue: number | null;

  private background: PIXI.Graphics;
  private symbolGraphics: PIXI.Graphics;
  private multiplierBadge: PIXI.Container | null;
  private winGlow: PIXI.Graphics;

  constructor() {
    super();

    this.id = `symbol_${Symbol.idCounter++}`;
    this._type = SymbolType.BLUE_GEM;
    this._gridPos = { row: 0, col: 0 };
    this._state = 'idle';
    this._isWinning = false;
    this._multiplierValue = null;

    // Create visual components
    this.background = new PIXI.Graphics();
    this.symbolGraphics = new PIXI.Graphics();
    this.winGlow = new PIXI.Graphics();
    this.multiplierBadge = null;

    this.addChild(this.winGlow);
    this.addChild(this.background);
    this.addChild(this.symbolGraphics);

    // Set pivot to center
    this.pivot.set(GameConfig.GRID.SYMBOL_WIDTH / 2, GameConfig.GRID.SYMBOL_HEIGHT / 2);

    this.winGlow.visible = false;
    this.drawSymbol();
  }

  get type(): SymbolType {
    return this._type;
  }

  get gridPos(): GridPosition {
    return this._gridPos;
  }

  get state(): SymbolState {
    return this._state;
  }

  get isWinning(): boolean {
    return this._isWinning;
  }

  get multiplierValue(): number | null {
    return this._multiplierValue;
  }

  public setType(type: SymbolType): void {
    this._type = type;
    this.drawSymbol();
  }

  public setGridPosition(row: number, col: number): void {
    this._gridPos = { row, col };
    this.updatePixelPosition();
  }

  public setState(state: SymbolState): void {
    this._state = state;
  }

  public setWinning(isWinning: boolean): void {
    this._isWinning = isWinning;
    this.winGlow.visible = isWinning;
  }

  public setMultiplier(value: number | null): void {
    this._multiplierValue = value;
    this.updateMultiplierBadge();
  }

  private updatePixelPosition(): void {
    const gridStartX = GameConfig.DESIGN_WIDTH / 2 -
      ((GameConfig.GRID.COLS * (GameConfig.GRID.SYMBOL_WIDTH + GameConfig.GRID.SPACING)) -
        GameConfig.GRID.SPACING) / 2;
    const gridStartY = GameConfig.DESIGN_HEIGHT / 2 -
      ((GameConfig.GRID.ROWS * (GameConfig.GRID.SYMBOL_HEIGHT + GameConfig.GRID.SPACING)) -
        GameConfig.GRID.SPACING) / 2;

    this.x = gridStartX +
      this._gridPos.col * (GameConfig.GRID.SYMBOL_WIDTH + GameConfig.GRID.SPACING) +
      GameConfig.GRID.SYMBOL_WIDTH / 2;
    this.y = gridStartY +
      this._gridPos.row * (GameConfig.GRID.SYMBOL_HEIGHT + GameConfig.GRID.SPACING) +
      GameConfig.GRID.SYMBOL_HEIGHT / 2;
  }

  private drawSymbol(): void {
    const config = SymbolConfig[this._type];
    const size = GameConfig.GRID.SYMBOL_WIDTH;
    const halfSize = size / 2;

    // Clear existing graphics
    this.background.clear();
    this.symbolGraphics.clear();
    this.winGlow.clear();

    // Draw win glow (initially hidden)
    this.winGlow.beginFill(GameConfig.COLORS.WIN_GLOW, 0.5);
    this.winGlow.drawCircle(halfSize, halfSize, halfSize + 5);
    this.winGlow.endFill();

    // Draw background circle
    this.background.beginFill(0x1a1a2e);
    this.background.drawCircle(halfSize, halfSize, halfSize - 4);
    this.background.endFill();
    this.background.lineStyle(3, config.color);
    this.background.drawCircle(halfSize, halfSize, halfSize - 4);

    // Draw symbol-specific graphics
    this.drawSymbolContent(config.color);
  }

  private drawSymbolContent(color: number): void {
    const size = GameConfig.GRID.SYMBOL_WIDTH;
    const cx = size / 2;
    const cy = size / 2;

    switch (this._type) {
      case SymbolType.ZEUS:
        this.drawZeus(cx, cy, color);
        break;
      case SymbolType.CROWN:
        this.drawCrown(cx, cy, color);
        break;
      case SymbolType.RING:
        this.drawRing(cx, cy, color);
        break;
      case SymbolType.HOURGLASS:
        this.drawHourglass(cx, cy, color);
        break;
      case SymbolType.GOBLET:
        this.drawGoblet(cx, cy, color);
        break;
      case SymbolType.SCATTER:
        this.drawScatter(cx, cy, color);
        break;
      default:
        this.drawGem(cx, cy, color);
        break;
    }
  }

  private drawZeus(cx: number, cy: number, color: number): void {
    const g = this.symbolGraphics;

    // Lightning bolt
    g.beginFill(color);
    g.moveTo(cx - 12, cy - 25);
    g.lineTo(cx + 8, cy - 3);
    g.lineTo(cx - 2, cy - 3);
    g.lineTo(cx + 12, cy + 25);
    g.lineTo(cx - 8, cy + 3);
    g.lineTo(cx + 2, cy + 3);
    g.closePath();
    g.endFill();

    // Glow
    g.beginFill(color, 0.3);
    g.drawCircle(cx, cy, 20);
    g.endFill();
  }

  private drawCrown(cx: number, cy: number, color: number): void {
    const g = this.symbolGraphics;

    // Crown body
    g.beginFill(color);
    g.moveTo(cx - 30, cy + 12);
    g.lineTo(cx - 30, cy - 8);
    g.lineTo(cx - 15, cy + 5);
    g.lineTo(cx, cy - 20);
    g.lineTo(cx + 15, cy + 5);
    g.lineTo(cx + 30, cy - 8);
    g.lineTo(cx + 30, cy + 12);
    g.closePath();
    g.endFill();

    // Gems
    g.beginFill(0xff4444);
    g.drawCircle(cx - 15, cy - 2, 4);
    g.endFill();
    g.beginFill(0x4444ff);
    g.drawCircle(cx, cy - 12, 5);
    g.endFill();
    g.beginFill(0x44ff44);
    g.drawCircle(cx + 15, cy - 2, 4);
    g.endFill();
  }

  private drawRing(cx: number, cy: number, color: number): void {
    const g = this.symbolGraphics;

    // Ring band
    g.lineStyle(7, color);
    g.drawCircle(cx, cy + 5, 25);

    // Gem setting
    g.lineStyle(0);
    g.beginFill(0x00ffff);
    g.moveTo(cx, cy - 28);
    g.lineTo(cx - 10, cy - 15);
    g.lineTo(cx, cy - 5);
    g.lineTo(cx + 10, cy - 15);
    g.closePath();
    g.endFill();
  }

  private drawHourglass(cx: number, cy: number, color: number): void {
    const g = this.symbolGraphics;

    // Top half
    g.beginFill(color, 0.7);
    g.moveTo(cx - 20, cy - 25);
    g.lineTo(cx + 20, cy - 25);
    g.lineTo(cx, cy);
    g.closePath();
    g.endFill();

    // Bottom half
    g.beginFill(color);
    g.moveTo(cx - 20, cy + 25);
    g.lineTo(cx + 20, cy + 25);
    g.lineTo(cx, cy);
    g.closePath();
    g.endFill();

    // Frame
    g.beginFill(0x8b4513);
    g.drawRect(cx - 23, cy - 28, 46, 5);
    g.drawRect(cx - 23, cy + 23, 46, 5);
    g.endFill();
  }

  private drawGoblet(cx: number, cy: number, color: number): void {
    const g = this.symbolGraphics;

    // Cup
    g.beginFill(color);
    g.moveTo(cx - 20, cy - 20);
    g.lineTo(cx - 15, cy + 8);
    g.lineTo(cx + 15, cy + 8);
    g.lineTo(cx + 20, cy - 20);
    g.closePath();
    g.endFill();

    // Stem
    g.beginFill(color);
    g.drawRect(cx - 4, cy + 8, 8, 12);
    g.endFill();

    // Base
    g.beginFill(color);
    g.drawEllipse(cx, cy + 22, 14, 5);
    g.endFill();
  }

  private drawScatter(cx: number, cy: number, color: number): void {
    const g = this.symbolGraphics;

    // Outer glow
    g.beginFill(color, 0.3);
    g.drawCircle(cx, cy, 30);
    g.endFill();

    g.beginFill(color, 0.5);
    g.drawCircle(cx, cy, 22);
    g.endFill();

    // Lightning bolts around
    g.lineStyle(2, 0xffff00);
    for (let i = 0; i < 4; i++) {
      const angle = (i * Math.PI) / 2;
      const x = cx + Math.cos(angle) * 16;
      const y = cy + Math.sin(angle) * 16;

      g.moveTo(x, y - 6);
      g.lineTo(x + 3, y);
      g.lineTo(x - 1, y);
      g.lineTo(x + 2, y + 6);
    }

    // Center
    g.lineStyle(0);
    g.beginFill(0xffff00);
    g.drawCircle(cx, cy, 12);
    g.endFill();

    // Add "S" indicator
    g.lineStyle(2, 0x000000);
    g.moveTo(cx + 4, cy - 4);
    g.arc(cx, cy - 4, 4, 0, Math.PI);
    g.arc(cx, cy + 4, 4, Math.PI, 0);
  }

  private drawGem(cx: number, cy: number, color: number): void {
    const g = this.symbolGraphics;

    // Diamond shape
    g.beginFill(color);
    g.moveTo(cx, cy - 30);
    g.lineTo(cx + 25, cy);
    g.lineTo(cx, cy + 30);
    g.lineTo(cx - 25, cy);
    g.closePath();
    g.endFill();

    // Facets
    g.lineStyle(2, 0xffffff, 0.3);
    g.moveTo(cx, cy - 30);
    g.lineTo(cx, cy + 30);
    g.moveTo(cx - 25, cy);
    g.lineTo(cx + 25, cy);

    // Shine
    g.lineStyle(0);
    g.beginFill(0xffffff, 0.4);
    g.drawCircle(cx - 8, cy - 8, 6);
    g.endFill();
  }

  private updateMultiplierBadge(): void {
    if (this.multiplierBadge) {
      this.removeChild(this.multiplierBadge);
      this.multiplierBadge = null;
    }

    if (this._multiplierValue !== null) {
      this.multiplierBadge = new PIXI.Container();

      const badge = new PIXI.Graphics();
      badge.beginFill(GameConfig.COLORS.PRIMARY_GOLD);
      badge.drawCircle(0, 0, 20);
      badge.endFill();
      badge.lineStyle(2, 0xffffff);
      badge.drawCircle(0, 0, 20);

      const text = new PIXI.Text(`${this._multiplierValue}x`, {
        fontSize: 14,
        fontWeight: 'bold',
        fill: 0x000000,
      });
      text.anchor.set(0.5);

      this.multiplierBadge.addChild(badge);
      this.multiplierBadge.addChild(text);
      this.multiplierBadge.position.set(
        GameConfig.GRID.SYMBOL_WIDTH - 15,
        15
      );

      this.addChild(this.multiplierBadge);
    }
  }

  public reset(): void {
    this._state = 'idle';
    this._isWinning = false;
    this._multiplierValue = null;
    this.scale.set(1);
    this.alpha = 1;
    this.rotation = 0;
    this.visible = true;
    this.winGlow.visible = false;

    if (this.multiplierBadge) {
      this.removeChild(this.multiplierBadge);
      this.multiplierBadge = null;
    }
  }

  public getPixelPosition(): { x: number; y: number } {
    return { x: this.x, y: this.y };
  }

  public static calculatePixelPosition(row: number, col: number): { x: number; y: number } {
    const gridStartX = GameConfig.DESIGN_WIDTH / 2 -
      ((GameConfig.GRID.COLS * (GameConfig.GRID.SYMBOL_WIDTH + GameConfig.GRID.SPACING)) -
        GameConfig.GRID.SPACING) / 2;
    const gridStartY = GameConfig.DESIGN_HEIGHT / 2 -
      ((GameConfig.GRID.ROWS * (GameConfig.GRID.SYMBOL_HEIGHT + GameConfig.GRID.SPACING)) -
        GameConfig.GRID.SPACING) / 2;

    return {
      x: gridStartX +
        col * (GameConfig.GRID.SYMBOL_WIDTH + GameConfig.GRID.SPACING) +
        GameConfig.GRID.SYMBOL_WIDTH / 2,
      y: gridStartY +
        row * (GameConfig.GRID.SYMBOL_HEIGHT + GameConfig.GRID.SPACING) +
        GameConfig.GRID.SYMBOL_HEIGHT / 2,
    };
  }
}
