import type { TreePosition } from '@/types/awards.types';

export interface TreeRowConfig {
  row: number;
  positions: readonly TreePosition[];
}

/**
 * Pyramidal distribution of the 10 award ornaments: rows of 1, 2, 3, and 4.
 */
export const TREE_PYRAMID_ROWS: readonly TreeRowConfig[] = [
  { row: 1, positions: [1] },
  { row: 2, positions: [2, 3] },
  { row: 3, positions: [4, 5, 6] },
  { row: 4, positions: [7, 8, 9, 10] },
] as const;

export const TREE_SLOT_LABELS: Record<TreePosition, string> = {
  1: 'Fila 1 · Cima (Esfera 1)',
  2: 'Fila 2 · Izquierda (Esfera 2)',
  3: 'Fila 2 · Derecha (Esfera 3)',
  4: 'Fila 3 · Izquierda (Esfera 4)',
  5: 'Fila 3 · Centro (Esfera 5)',
  6: 'Fila 3 · Derecha (Esfera 6)',
  7: 'Fila 4 · Extremo Izq. (Esfera 7)',
  8: 'Fila 4 · Centro Izq. (Esfera 8)',
  9: 'Fila 4 · Centro Der. (Esfera 9)',
  10: 'Fila 4 · Extremo Der. (Esfera 10)',
};
