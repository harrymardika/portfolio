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

/** Fisher-Yates shuffle in place, in an order that is the same for the same seed. */
function shuffle<T>(items: T[], seed: number): T[] {
  const random = createRandom(seed);
  for (let index = items.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1));
    [items[index], items[other]] = [items[other] as T, items[index] as T];
  }
  return items;
}

/** Every cell of the screen grid once, in a random order that is the same for the same seed. */
export function shuffledCells(cols: number, rows: number, seed: number): Cell[] {
  const cells = Array.from({ length: cols * rows }, (_, index) => ({
    x: index % cols,
    y: Math.floor(index / cols),
  }));
  return shuffle(cells, seed);
}

/** Filled cells of the logo, centred on the cols × rows screen grid, in the seeded order they appear. */
export function logoOrder(logo: readonly string[], cols: number, rows: number, seed: number): Cell[] {
  const cells = logoCells(logo, cols, rows)
    .filter((cell) => cell.filled)
    .map(({ x, y }) => ({ x, y }));
  return shuffle(cells, seed);
}

/**
 * How many of `count` cells (the first ones of shuffledCells) are painted at progress 0..1.
 * Whole number, never falls, 0 → 0, 1 → count, and few at first: ceil(count * progress ** 2).
 */
export function coverAt(count: number, progress: number): number {
  const share = Math.min(1, Math.max(0, progress));
  return Math.ceil(count * share ** 2);
}
