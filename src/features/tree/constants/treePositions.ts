import type { TreePosition } from '@/types/awards.types';

export interface TreeRowConfig {
  row: number;
  positions: readonly TreePosition[];
}

/**
 * Pyramidal Christmas Tree distribution for all 23 categories:
 * 1 + 2 + 3 + 4 + 6 + 7 = 23 interactive ornaments.
 */
export const TREE_PYRAMID_ROWS: readonly TreeRowConfig[] = [
  { row: 1, positions: [1] },
  { row: 2, positions: [2, 3] },
  { row: 3, positions: [4, 5, 6] },
  { row: 4, positions: [7, 8, 9, 10] },
  { row: 5, positions: [11, 12, 13, 14, 15, 16] },
  { row: 6, positions: [17, 18, 19, 20, 21, 22, 23] },
] as const;

export const TREE_SLOT_LABELS: Record<TreePosition, string> = {
  1: 'Fila 1 · Esfera 1 (Cima)',
  2: 'Fila 2 · Esfera 2',
  3: 'Fila 2 · Esfera 3',
  4: 'Fila 3 · Esfera 4',
  5: 'Fila 3 · Esfera 5',
  6: 'Fila 3 · Esfera 6',
  7: 'Fila 4 · Esfera 7',
  8: 'Fila 4 · Esfera 8',
  9: 'Fila 4 · Esfera 9',
  10: 'Fila 4 · Esfera 10',
  11: 'Fila 5 · Esfera 11',
  12: 'Fila 5 · Esfera 12',
  13: 'Fila 5 · Esfera 13',
  14: 'Fila 5 · Esfera 14',
  15: 'Fila 5 · Esfera 15',
  16: 'Fila 5 · Esfera 16',
  17: 'Fila 6 · Esfera 17 (Base)',
  18: 'Fila 6 · Esfera 18 (Base)',
  19: 'Fila 6 · Esfera 19 (Base)',
  20: 'Fila 6 · Esfera 20 (Base)',
  21: 'Fila 6 · Esfera 21 (Base)',
  22: 'Fila 6 · Esfera 22 (Base)',
  23: 'Fila 6 · Esfera 23 (Base)',
};
