import * as PIXI from 'pixi.js';
import { Symbol } from './Symbol';
import { SymbolPool } from './SymbolPool';
import { SymbolType, SymbolGrid, GridPosition } from '../types/SymbolTypes';
import { GameConfig } from '../config/GameConfig';

export class Grid extends PIXI.Container {
  private symbolPool: SymbolPool;
  private symbolContainer: PIXI.Container;
  private frameContainer: PIXI.Container;
  private maskGraphics: PIXI.Graphics;
  private currentGrid: SymbolGrid = [];
  private symbolSprites: Map<string, Symbol> = new Map();

  constructor() {
    super();

    // Create containers
    this.frameContainer = new PIXI.Container();
    this.symbolContainer = new PIXI.Container();
    this.maskGraphics = new PIXI.Graphics();

    this.addChild(this.frameContainer);
    this.addChild(this.symbolContainer);

    // Initialize symbol pool
    this.symbolPool = new SymbolPool(this.symbolContainer);

    // Set up grid positioning
    this.setupGrid();
    this.drawFrame();
    this.setupMask();
  }

  private setupGrid(): void {
    // Position container at center of screen
    this.x = 0;
    this.y = 0;
  }

  private drawFrame(): void {
    const gridWidth =
      GameConfig.GRID.COLS * (GameConfig.GRID.SYMBOL_WIDTH + GameConfig.GRID.SPACING) -
      GameConfig.GRID.SPACING;
    const gridHeight =
      GameConfig.GRID.ROWS * (GameConfig.GRID.SYMBOL_HEIGHT + GameConfig.GRID.SPACING) -
      GameConfig.GRID.SPACING;

    const startX = GameConfig.DESIGN_WIDTH / 2 - gridWidth / 2;
    const startY = GameConfig.DESIGN_HEIGHT / 2 - gridHeight / 2;

    const frame = new PIXI.Graphics();

    // Outer frame glow
    frame.beginFill(GameConfig.COLORS.PRIMARY_GOLD, 0.1);
    frame.drawRoundedRect(
      startX - 20,
      startY - 20,
      gridWidth + 40,
      gridHeight + 40,
      15
    );
    frame.endFill();

    // Main frame
    frame.lineStyle(4, GameConfig.COLORS.PRIMARY_GOLD, 0.8);
    frame.drawRoundedRect(
      startX - 10,
      startY - 10,
      gridWidth + 20,
      gridHeight + 20,
      10
    );
    frame.lineStyle(0);

    // Inner shadow
    frame.beginFill(0x000000, 0.3);
    frame.drawRoundedRect(
      startX - 5,
      startY - 5,
      gridWidth + 10,
      gridHeight + 10,
      8
    );
    frame.endFill();

    // Grid background
    frame.beginFill(0x0a0a1a, 0.9);
    frame.drawRoundedRect(startX, startY, gridWidth, gridHeight, 5);
    frame.endFill();

    this.frameContainer.addChild(frame);
  }

  private setupMask(): void {
    const gridWidth =
      GameConfig.GRID.COLS * (GameConfig.GRID.SYMBOL_WIDTH + GameConfig.GRID.SPACING) -
      GameConfig.GRID.SPACING;
    const gridHeight =
      GameConfig.GRID.ROWS * (GameConfig.GRID.SYMBOL_HEIGHT + GameConfig.GRID.SPACING) -
      GameConfig.GRID.SPACING;

    const startX = GameConfig.DESIGN_WIDTH / 2 - gridWidth / 2;
    const startY = GameConfig.DESIGN_HEIGHT / 2 - gridHeight / 2;

    // Add some extra height for tumble animations
    this.maskGraphics.beginFill(0xffffff);
    this.maskGraphics.drawRect(startX - 5, startY - 5, gridWidth + 10, gridHeight + 10);
    this.maskGraphics.endFill();

    this.symbolContainer.mask = this.maskGraphics;
    this.addChild(this.maskGraphics);
  }

  public setGrid(grid: SymbolGrid): void {
    this.clearGrid();
    this.currentGrid = grid;

    for (let row = 0; row < GameConfig.GRID.ROWS; row++) {
      for (let col = 0; col < GameConfig.GRID.COLS; col++) {
        const symbolType = grid[row][col];
        const symbol = this.symbolPool.acquire(symbolType, row, col);
        this.symbolSprites.set(`${row},${col}`, symbol);
      }
    }
  }

  public updateSymbol(row: number, col: number, type: SymbolType): void {
    const key = `${row},${col}`;
    const symbol = this.symbolSprites.get(key);

    if (symbol) {
      symbol.setType(type);
    } else {
      const newSymbol = this.symbolPool.acquire(type, row, col);
      this.symbolSprites.set(key, newSymbol);
    }

    if (this.currentGrid[row]) {
      this.currentGrid[row][col] = type;
    }
  }

  public getSymbolAt(row: number, col: number): Symbol | undefined {
    return this.symbolSprites.get(`${row},${col}`);
  }

  public getSymbolsOfType(type: SymbolType): Symbol[] {
    return this.symbolPool.findSymbolsOfType(type);
  }

  public getWinningSymbols(): Symbol[] {
    return this.symbolPool.getActiveSymbols().filter((s) => s.isWinning);
  }

  public setWinningPositions(positions: GridPosition[]): void {
    // Clear previous winning state
    for (const symbol of this.symbolPool.getActiveSymbols()) {
      symbol.setWinning(false);
    }

    // Set new winning symbols
    for (const pos of positions) {
      const symbol = this.getSymbolAt(pos.row, pos.col);
      if (symbol) {
        symbol.setWinning(true);
      }
    }
  }

  public clearWinningState(): void {
    for (const symbol of this.symbolPool.getActiveSymbols()) {
      symbol.setWinning(false);
    }
  }

  public removeSymbolsAt(positions: GridPosition[]): Symbol[] {
    const removedSymbols: Symbol[] = [];

    for (const pos of positions) {
      const key = `${pos.row},${pos.col}`;
      const symbol = this.symbolSprites.get(key);

      if (symbol) {
        removedSymbols.push(symbol);
        this.symbolSprites.delete(key);
      }
    }

    return removedSymbols;
  }

  public releaseSymbols(symbols: Symbol[]): void {
    for (const symbol of symbols) {
      this.symbolPool.release(symbol);
    }
  }

  public addNewSymbol(row: number, col: number, type: SymbolType, startY?: number): Symbol {
    const symbol = this.symbolPool.acquire(type, row, col);
    this.symbolSprites.set(`${row},${col}`, symbol);

    // Optionally start from above the grid for drop animation
    if (startY !== undefined) {
      symbol.y = startY;
    }

    return symbol;
  }

  public moveSymbol(symbol: Symbol, fromRow: number, fromCol: number, toRow: number, toCol: number): void {
    const fromKey = `${fromRow},${fromCol}`;
    const toKey = `${toRow},${toCol}`;

    this.symbolSprites.delete(fromKey);
    this.symbolSprites.set(toKey, symbol);
    symbol.setGridPosition(toRow, toCol);
  }

  public clearGrid(): void {
    this.symbolPool.releaseAll();
    this.symbolSprites.clear();
    this.currentGrid = [];
  }

  public getCurrentGrid(): SymbolGrid {
    return this.currentGrid.map((row) => [...row]);
  }

  public getAllSymbols(): Symbol[] {
    return this.symbolPool.getActiveSymbols();
  }

  public getSymbolContainer(): PIXI.Container {
    return this.symbolContainer;
  }

  public getGridDimensions(): { width: number; height: number; startX: number; startY: number } {
    const gridWidth =
      GameConfig.GRID.COLS * (GameConfig.GRID.SYMBOL_WIDTH + GameConfig.GRID.SPACING) -
      GameConfig.GRID.SPACING;
    const gridHeight =
      GameConfig.GRID.ROWS * (GameConfig.GRID.SYMBOL_HEIGHT + GameConfig.GRID.SPACING) -
      GameConfig.GRID.SPACING;

    return {
      width: gridWidth,
      height: gridHeight,
      startX: GameConfig.DESIGN_WIDTH / 2 - gridWidth / 2,
      startY: GameConfig.DESIGN_HEIGHT / 2 - gridHeight / 2,
    };
  }

  public destroy(): void {
    this.symbolPool.destroy();
    super.destroy({ children: true });
  }
}
