/** The screen grid of dots and how a picture map is sampled onto it. */
import { dotLevel, type HalftoneMap, type Theme } from './level';
import type { Rect } from './placement';

/** One size on every screen: at 7px the face on a phone was no longer recognisable. */
export const CELL = 6;

/**
 * Dot levels (0..1), row by row, for a grid of `cols` × `rows` cells with the picture at `rect`.
 * Each cell averages a few samples of the map area it covers. Background samples (0) are left out of
 * the average, so edges get no false tone; a cell that is mostly background stays empty. A picture that
 * moves passes its last grid as `levels`, to be written over.
 */
export function sample(
  map: HalftoneMap,
  rect: Rect,
  cols: number,
  rows: number,
  cell: number,
  theme: Theme,
  levels: Float32Array = new Float32Array(cols * rows),
): Float32Array {
  levels.fill(0);
  if (rect.width <= 0 || rect.height <= 0) return levels;
  const sx = map.width / rect.width;
  const sy = map.height / rect.height;
  const n = Math.min(4, Math.max(2, Math.ceil(cell * sx)));
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      let sum = 0;
      let count = 0;
      for (let j = 0; j < n; j++) {
        const my = Math.floor(((row + (j + 0.5) / n) * cell - rect.y) * sy);
        if (my < 0 || my >= map.height) continue;
        for (let i = 0; i < n; i++) {
          const mx = Math.floor(((col + (i + 0.5) / n) * cell - rect.x) * sx);
          if (mx < 0 || mx >= map.width) continue;
          const value = map.data[my * map.width + mx] ?? 0;
          if (value === 0) continue;
          sum += value;
          count++;
        }
      }
      if (count * 2 >= n * n) levels[row * cols + col] = dotLevel(sum / count, map.tone, theme);
    }
  }
  return levels;
}
