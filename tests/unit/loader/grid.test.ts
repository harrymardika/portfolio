import { describe, expect, it } from 'bun:test';

import { LOGO_GRID, LOGO_SIZE } from '@/lib/brand/logo';
import { logoCells, shuffledCells } from '@/lib/loader/grid';

const key = (cell: { x: number; y: number }): string => `${cell.x},${cell.y}`;

describe('logoCells', () => {
  it('centres the logo on the screen grid', () => {
    expect(logoCells(['10', '01'], 6, 4)).toEqual([
      { x: 2, y: 1, filled: true },
      { x: 3, y: 1, filled: false },
      { x: 2, y: 2, filled: false },
      { x: 3, y: 2, filled: true },
    ]);
  });

  it('keeps the whole logo on a screen that is large enough', () => {
    expect(logoCells(LOGO_GRID, 12, 26)).toHaveLength(LOGO_SIZE * LOGO_SIZE);
  });

  it('drops the cells outside a screen that is too small', () => {
    const cells = logoCells(LOGO_GRID, 4, 4);
    expect(cells).toHaveLength(16);
    expect(cells.every((cell) => cell.x >= 0 && cell.x < 4 && cell.y >= 0 && cell.y < 4)).toBe(true);
  });
});

describe('shuffledCells', () => {
  it('contains every cell exactly once', () => {
    const cells = shuffledCells(7, 5, 1);
    expect(cells).toHaveLength(35);
    expect(new Set(cells.map(key)).size).toBe(35);
  });

  it('gives the same order for the same seed and another one for another seed', () => {
    expect(shuffledCells(7, 5, 1)).toEqual(shuffledCells(7, 5, 1));
    expect(shuffledCells(7, 5, 1).map(key)).not.toEqual(shuffledCells(7, 5, 2).map(key));
  });
});
