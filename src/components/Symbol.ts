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
    this.winGlow.circle(halfSize, halfSize, halfSize + 5);
    this.winGlow.fill({ color: GameConfig.COLORS.WIN_GLOW, alpha: 0.5 });

    // Draw background circle
    this.background.circle(halfSize, halfSize, halfSize - 4);
    this.background.fill({ color: 0x1a1a2e });
    this.background.stroke({ color: config.color, width: 3 });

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
    g.moveTo(cx - 12, cy - 25);
    g.lineTo(cx + 8, cy - 3);
    g.lineTo(cx - 2, cy - 3);
    g.lineTo(cx + 12, cy + 25);
    g.lineTo(cx - 8, cy + 3);
    g.lineTo(cx + 2, cy + 3);
    g.closePath();
    g.fill({ color });

    // Glow
    g.circle(cx, cy, 20);
    g.fill({ color, alpha: 0.3 });
  }

  private drawCrown(cx: number, cy: number, color: number): void {
    const g = this.symbolGraphics;

    // Crown body
    g.moveTo(cx - 30, cy + 12);
    g.lineTo(cx - 30, cy - 8);
    g.lineTo(cx - 15, cy + 5);
    g.lineTo(cx, cy - 20);
    g.lineTo(cx + 15, cy + 5);
    g.lineTo(cx + 30, cy - 8);
    g.lineTo(cx + 30, cy + 12);
    g.closePath();
    g.fill({ color });

    // Gems
    g.circle(cx - 15, cy - 2, 4);
    g.fill({ color: 0xff4444 });
    g.circle(cx, cy - 12, 5);
    g.fill({ color: 0x4444ff });
    g.circle(cx + 15, cy - 2, 4);
    g.fill({ color: 0x44ff44 });
  }

  private drawRing(cx: number, cy: number, color: number): void {
    const g = this.symbolGraphics;

    // Ring band
    g.circle(cx, cy + 5, 25);
    g.stroke({ color, width: 7 });

    // Gem setting
    g.moveTo(cx, cy - 28);
    g.lineTo(cx - 10, cy - 15);
    g.lineTo(cx, cy - 5);
    g.lineTo(cx + 10, cy - 15);
    g.closePath();
    g.fill({ color: 0x00ffff });
  }

  private drawHourglass(cx: number, cy: number, color: number): void {
    const g = this.symbolGraphics;

    // Top half
    g.moveTo(cx - 20, cy - 25);
    g.lineTo(cx + 20, cy - 25);
    g.lineTo(cx, cy);
    g.closePath();
    g.fill({ color, alpha: 0.7 });

    // Bottom half
    g.moveTo(cx - 20, cy + 25);
    g.lineTo(cx + 20, cy + 25);
    g.lineTo(cx, cy);
    g.closePath();
    g.fill({ color });

    // Frame
    g.rect(cx - 23, cy - 28, 46, 5);
    g.rect(cx - 23, cy + 23, 46, 5);
    g.fill({ color: 0x8b4513 });
  }

  private drawGoblet(cx: number, cy: number, color: number): void {
    const g = this.symbolGraphics;

    // Cup
    g.moveTo(cx - 20, cy - 20);
    g.lineTo(cx - 15, cy + 8);
    g.lineTo(cx + 15, cy + 8);
    g.lineTo(cx + 20, cy - 20);
    g.closePath();
    g.fill({ color });

    // Stem
    g.rect(cx - 4, cy + 8, 8, 12);
    g.fill({ color });

    // Base
    g.ellipse(cx, cy + 22, 14, 5);
    g.fill({ color });
  }

  private drawScatter(cx: number, cy: number, color: number): void {
    const g = this.symbolGraphics;

    // Outer glow
    g.circle(cx, cy, 30);
    g.fill({ color, alpha: 0.3 });

    g.circle(cx, cy, 22);
    g.fill({ color, alpha: 0.5 });

    // Lightning bolts around
    for (let i = 0; i < 4; i++) {
      const angle = (i * Math.PI) / 2;
      const x = cx + Math.cos(angle) * 16;
      const y = cy + Math.sin(angle) * 16;

      g.moveTo(x, y - 6);
      g.lineTo(x + 3, y);
      g.lineTo(x - 1, y);
      g.lineTo(x + 2, y + 6);
      g.stroke({ color: 0xffff00, width: 2 });
    }

    // Center
    g.circle(cx, cy, 12);
    g.fill({ color: 0xffff00 });

    // Add "S" text indicator
    g.moveTo(cx + 4, cy - 4);
    g.arc(cx, cy - 4, 4, 0, Math.PI);
    g.arc(cx, cy + 4, 4, Math.PI, 0);
    g.stroke({ color: 0x000000, width: 2 });
  }

  private drawGem(cx: number, cy: number, color: number): void {
    const g = this.symbolGraphics;

    // Diamond shape
    g.moveTo(cx, cy - 30);
    g.lineTo(cx + 25, cy);
    g.lineTo(cx, cy + 30);
    g.lineTo(cx - 25, cy);
    g.closePath();
    g.fill({ color });

    // Facets
    g.moveTo(cx, cy - 30);
    g.lineTo(cx, cy + 30);
    g.stroke({ color: 0xffffff, alpha: 0.3, width: 2 });

    g.moveTo(cx - 25, cy);
    g.lineTo(cx + 25, cy);
    g.stroke({ color: 0xffffff, alpha: 0.3, width: 2 });

    // Shine
    g.circle(cx - 8, cy - 8, 6);
    g.fill({ color: 0xffffff, alpha: 0.4 });
  }

  private updateMultiplierBadge(): void {
    if (this.multiplierBadge) {
      this.removeChild(this.multiplierBadge);
      this.multiplierBadge = null;
    }

    if (this._multiplierValue !== null) {
      this.multiplierBadge = new PIXI.Container();

      const badge = new PIXI.Graphics();
      badge.circle(0, 0, 20);
      badge.fill({ color: GameConfig.COLORS.PRIMARY_GOLD });
      badge.stroke({ color: 0xffffff, width: 2 });

      const text = new PIXI.Text({
        text: `${this._multiplierValue}x`,
        style: {
          fontSize: 14,
          fontWeight: 'bold',
          fill: 0x000000,
        },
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
