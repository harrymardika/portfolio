import { describe, expect, it } from 'bun:test';

import { LOGO_GRID, LOGO_SIZE } from '@/lib/brand/logo';
import { coverAt, logoCells, logoOrder, shuffledCells } from '@/lib/loader/grid';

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

describe('logoOrder', () => {
  const cols = 12;
  const rows = 26;
  const filledKeys = logoCells(LOGO_GRID, cols, rows)
    .filter((cell) => cell.filled)
    .map(key)
    .sort();

  it('contains every filled cell of the logo exactly once and nothing else', () => {
    const order = logoOrder(LOGO_GRID, cols, rows, 1);
    expect(order).toHaveLength(filledKeys.length);
    expect(order.map(key).sort()).toEqual(filledKeys);
    expect(new Set(order.map(key)).size).toBe(order.length);
  });

  it('has as many cells as the logo has filled ones', () => {
    const filledInLogo = LOGO_GRID.join('').split('1').length - 1;
    expect(logoOrder(LOGO_GRID, cols, rows, 1)).toHaveLength(filledInLogo);
  });

  it('gives the same order for the same seed', () => {
    expect(logoOrder(LOGO_GRID, cols, rows, 3)).toEqual(logoOrder(LOGO_GRID, cols, rows, 3));
  });

  it('only returns cells as x and y, without the filled flag', () => {
    const [first] = logoOrder(LOGO_GRID, cols, rows, 1);
    expect(Object.keys(first ?? {}).sort()).toEqual(['x', 'y']);
  });
});

describe('coverAt', () => {
  const count = 35;

  it('is 0 at the start and the whole count at the end', () => {
    expect(coverAt(count, 0)).toBe(0);
    expect(coverAt(count, 1)).toBe(count);
  });

  it('never falls', () => {
    let previous = 0;
    for (let index = 0; index <= 100; index += 1) {
      const covered = coverAt(count, index / 100);
      expect(covered).toBeGreaterThanOrEqual(previous);
      expect(Number.isInteger(covered)).toBe(true);
      previous = covered;
    }
  });

  it('paints few cells at first', () => {
    expect(coverAt(count, 0.5)).toBe(Math.ceil(count / 4));
  });

  it('clamps the progress to 0..1', () => {
    expect(coverAt(count, -1)).toBe(0);
    expect(coverAt(count, 2)).toBe(count);
  });
});
