/** Draws one grid of dot levels, one fill per alpha bucket. */
import { dissolved } from './dissolve';
import { CURSOR_RADIUS, disturb, type Dot } from './disturb';
import { MAX_DOT } from './level';
import type { Rect } from './placement';
import { ALPHAS, bucketFor, quietAlpha } from './quiet';

const MIN_LEVEL = 0.06;

export interface Picture {
  levels: Float32Array;
  cols: number;
  cell: number;
  width: number;
  height: number;
  colour: string;
  quiet: readonly Rect[];
  /** Alpha bucket of every cell at rest. */
  buckets: Uint8Array;
  pointer: { x: number; y: number; strength: number };
  scrolled: number;
}

export function render(ctx: CanvasRenderingContext2D, picture: Picture): void {
  const { levels, cols, cell, width, height, quiet, buckets, pointer, scrolled } = picture;
  const paths = ALPHAS.map(() => new Path2D());
  const dot: Dot = { x: 0, y: 0, level: 0 };
  for (let i = 0; i < levels.length; i++) {
    const col = i % cols;
    const row = (i - col) / cols;
    const x = (col + 0.5) * cell;
    const y = (row + 0.5) * cell;
    dot.x = x;
    dot.y = y;
    dot.level = levels[i] ?? 0;
    let bucket = buckets[i] ?? 0;
    const near =
      pointer.strength > 0 &&
      Math.abs(x - pointer.x) < CURSOR_RADIUS &&
      Math.abs(y - pointer.y) < CURSOR_RADIUS;
    if (near) {
      disturb(dot, pointer.x, pointer.y, pointer.strength, col, row);
      // A pushed dot may have moved towards text.
      if (quiet.length > 0) bucket = bucketFor(quietAlpha(dot.x, dot.y, quiet));
    }
    if (dot.level < MIN_LEVEL || dissolved(col, row, y, height, scrolled)) continue;
    const radius = (dot.level * cell * MAX_DOT) / 2;
    const path = paths[bucket];
    path?.moveTo(dot.x + radius, dot.y);
    path?.arc(dot.x, dot.y, radius, 0, Math.PI * 2);
  }
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = picture.colour;
  paths.forEach((path, i) => {
    ctx.globalAlpha = ALPHAS[i] ?? 1;
    ctx.fill(path);
  });
  ctx.globalAlpha = 1;
}
