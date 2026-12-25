/** Pure cell math of the loader's pixel grid. No DOM. */
import { createRandom } from '@/lib/motion/scramble-text';

export interface Cell {
  readonly x: number;
  readonly y: number;
}

/** Cells of the logo, centred on a `cols` × `rows` screen grid. Cells outside the screen are dropped. */
export function logoCells(
  logo: readonly string[],
  cols: number,
  rows: number,
): (Cell & { readonly filled: boolean })[] {
  const left = Math.floor((cols - (logo[0]?.length ?? 0)) / 2);
  const top = Math.floor((rows - logo.length) / 2);
  return logo
    .flatMap((row, y) => Array.from(row, (value, x) => ({ x: left + x, y: top + y, filled: value === '1' })))
    .filter((cell) => cell.x >= 0 && cell.x < cols && cell.y >= 0 && cell.y < rows);
}

/** Every cell of the screen grid once, in a random order that is the same for the same seed. */
export function shuffledCells(cols: number, rows: number, seed: number): Cell[] {
  const cells = Array.from({ length: cols * rows }, (_, index) => ({
    x: index % cols,
    y: Math.floor(index / cols),
  }));
  const random = createRandom(seed);
  for (let index = cells.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1));
    [cells[index], cells[other]] = [cells[other] as Cell, cells[index] as Cell];
  }
  return cells;
}

/** Filled cells of the logo, centred on the cols × rows screen grid, in the seeded order they appear. */
export function logoOrder(_logo: readonly string[], _cols: number, _rows: number, _seed: number): Cell[] {
  throw new Error('Not implemented (T21.1a)');
}

/**
 * How many of `count` cells (the first ones of shuffledCells) are painted at progress 0..1.
 * Whole number, never falls, 0 → 0, 1 → count, and few at first: ceil(count * progress ** 2).
 */
export function coverAt(_count: number, _progress: number): number {
  throw new Error('Not implemented (T21.1a)');
}
