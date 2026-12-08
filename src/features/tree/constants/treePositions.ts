import type { TreePosition } from '@/types/awards.types';

export const TREE_VISIBLE_ORNAMENTS = 15 as const;

export interface TreeDisplayRowConfig {
  row: number;
  slotIndices: readonly number[];
}

/**
 * Single responsive Christmas Tree pyramid showing exactly 15 ornaments at a time:
 * 1 + 2 + 3 + 4 + 5 = 15 spheres, rotating randomly across all 23 categories every 3 seconds.
 */
export const TREE_DISPLAY_ROWS: readonly TreeDisplayRowConfig[] = [
  { row: 1, slotIndices: [0] },
  { row: 2, slotIndices: [1, 2] },
  { row: 3, slotIndices: [3, 4, 5] },
  { row: 4, slotIndices: [6, 7, 8, 9] },
  { row: 5, slotIndices: [10, 11, 12, 13, 14] },
] as const;

export const TREE_SLOT_LABELS: Record<TreePosition, string> = {
  1: 'Orden #01',
  2: 'Orden #02',
  3: 'Orden #03',
  4: 'Orden #04',
  5: 'Orden #05',
  6: 'Orden #06',
  7: 'Orden #07',
  8: 'Orden #08',
  9: 'Orden #09',
  10: 'Orden #10',
  11: 'Orden #11',
  12: 'Orden #12',
  13: 'Orden #13',
  14: 'Orden #14',
  15: 'Orden #15',
  16: 'Orden #16',
  17: 'Orden #17',
  18: 'Orden #18',
  19: 'Orden #19',
  20: 'Orden #20',
  21: 'Orden #21',
  22: 'Orden #22',
  23: 'Orden #23',
};
