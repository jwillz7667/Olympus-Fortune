export enum SymbolType {
  ZEUS = 'zeus',
  CROWN = 'crown',
  RING = 'ring',
  HOURGLASS = 'hourglass',
  GOBLET = 'goblet',
  RED_GEM = 'red_gem',
  PURPLE_GEM = 'purple_gem',
  GREEN_GEM = 'green_gem',
  BLUE_GEM = 'blue_gem',
  SCATTER = 'scatter',
}

export const SYMBOL_ORDER: SymbolType[] = [
  SymbolType.ZEUS,
  SymbolType.CROWN,
  SymbolType.RING,
  SymbolType.HOURGLASS,
  SymbolType.GOBLET,
  SymbolType.RED_GEM,
  SymbolType.PURPLE_GEM,
  SymbolType.GREEN_GEM,
  SymbolType.BLUE_GEM,
  SymbolType.SCATTER,
];

export interface SymbolDefinition {
  type: SymbolType;
  name: string;
  weight: number;
  color: number;
  payouts: Record<number, number>;
  minCount: number;
}

export interface GridPosition {
  row: number;
  col: number;
}

export interface SymbolInstance {
  id: string;
  type: SymbolType;
  gridPos: GridPosition;
  multiplierValue?: number;
}

export type SymbolGrid = SymbolType[][];

export interface SymbolAnimationState {
  idle: 'idle';
  spinning: 'spinning';
  landing: 'landing';
  winning: 'winning';
  removing: 'removing';
}
