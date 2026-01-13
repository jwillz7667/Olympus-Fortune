import * as PIXI from 'pixi.js';
import { Symbol } from './Symbol';
import { SymbolType } from '../types/SymbolTypes';
import { GameConfig } from '../config/GameConfig';

export class SymbolPool {
  private pool: Symbol[] = [];
  private active: Set<Symbol> = new Set();
  private container: PIXI.Container;

  constructor(container: PIXI.Container) {
    this.container = container;
    this.initialize();
  }

  private initialize(): void {
    const poolSize = GameConfig.POOL.SYMBOL_POOL_SIZE;

    for (let i = 0; i < poolSize; i++) {
      const symbol = new Symbol();
      symbol.visible = false;
      this.container.addChild(symbol);
      this.pool.push(symbol);
    }

    console.log(`SymbolPool initialized with ${poolSize} symbols`);
  }

  public acquire(type: SymbolType, row: number, col: number): Symbol {
    let symbol = this.pool.pop();

    if (!symbol) {
      // Pool exhausted, create new symbol and log warning
      console.warn('SymbolPool exhausted, creating new symbol');
      symbol = new Symbol();
      this.container.addChild(symbol);
    }

    symbol.reset();
    symbol.setType(type);
    symbol.setGridPosition(row, col);
    symbol.visible = true;

    this.active.add(symbol);
    return symbol;
  }

  public release(symbol: Symbol): void {
    if (!this.active.has(symbol)) {
      console.warn('Attempting to release symbol not in active set');
      return;
    }

    symbol.reset();
    symbol.visible = false;
    this.active.delete(symbol);
    this.pool.push(symbol);
  }

  public releaseAll(): void {
    for (const symbol of this.active) {
      symbol.reset();
      symbol.visible = false;
      this.pool.push(symbol);
    }
    this.active.clear();
  }

  public getActiveSymbols(): Symbol[] {
    return Array.from(this.active);
  }

  public getActiveCount(): number {
    return this.active.size;
  }

  public getPoolSize(): number {
    return this.pool.length;
  }

  public findSymbolAt(row: number, col: number): Symbol | undefined {
    for (const symbol of this.active) {
      if (symbol.gridPos.row === row && symbol.gridPos.col === col) {
        return symbol;
      }
    }
    return undefined;
  }

  public findSymbolsOfType(type: SymbolType): Symbol[] {
    return Array.from(this.active).filter((s) => s.type === type);
  }

  public destroy(): void {
    for (const symbol of this.active) {
      this.container.removeChild(symbol);
      symbol.destroy();
    }
    for (const symbol of this.pool) {
      this.container.removeChild(symbol);
      symbol.destroy();
    }
    this.active.clear();
    this.pool = [];
  }
}
