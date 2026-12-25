/** Draws one grid of dot levels, one fill per alpha bucket; scrolling shrinks them behind a ragged front. */
import { CURSOR_RADIUS, disturb, type Dot } from './disturb';
import { frontScale, HERO_EDGE } from './front';
import { MAX_DOT } from './level';
import type { Rect } from './placement';
import { ALPHAS, bucketFor, quietAlpha } from './quiet';

const MIN_LEVEL = 0.06;
/** Below this radius in px a square of the same area looks the same and is much cheaper than an arc. */
const ARC_RADIUS = 1.2;
/** Px the front climbs for every px scrolled. */
const SCROLL_FACTOR = 1.6;
/** This wander line swings almost fully to both sides, also within the few columns of a phone. */
const SEED = 2;

/** Where the front is, in px from the top. Before any scroll it is far enough below to touch no dot. */
export const frontY = (height: number, scrolled: number): number =>
  height + HERO_EDGE.feather + HERO_EDGE.ragged - SCROLL_FACTOR * scrolled;

/** First row in which a dot can be smaller than at rest. */
export const bandRow = (height: number, scrolled: number, cell: number): number =>
  Math.max(0, Math.floor((frontY(height, scrolled) - HERO_EDGE.feather - HERO_EDGE.ragged) / cell));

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

/** Clears the canvas and draws the rows from `fromRow` down. */
export function render(ctx: CanvasRenderingContext2D, picture: Picture, fromRow = 0): void {
  const { levels, cols, cell, width, height, quiet, buckets, pointer, scrolled } = picture;
  const paths = ALPHAS.map(() => new Path2D());
  const dot: Dot = { x: 0, y: 0, level: 0 };
  const front = frontY(height, scrolled);
  // Rows further below the front than the edge wanders are empty.
  const end = Math.min(levels.length, Math.max(0, Math.ceil((front + HERO_EDGE.ragged) / cell)) * cols);
  const solid = front - HERO_EDGE.feather - HERO_EDGE.ragged;
  for (let i = fromRow * cols; i < end; i++) {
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
    if (dot.level < MIN_LEVEL) continue;
    const scale = y <= solid ? 1 : frontScale(col, row, front - y, HERO_EDGE, SEED);
    if (scale <= 0) continue;
    const radius = (scale * dot.level * cell * MAX_DOT) / 2;
    const path = paths[bucket];
    if (radius < ARC_RADIUS) {
      const side = radius * Math.sqrt(Math.PI);
      path?.rect(dot.x - side / 2, dot.y - side / 2, side, side);
    } else {
      path?.moveTo(dot.x + radius, dot.y);
      path?.arc(dot.x, dot.y, radius, 0, Math.PI * 2);
    }
  }
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = picture.colour;
  paths.forEach((path, i) => {
    ctx.globalAlpha = ALPHAS[i] ?? 1;
    ctx.fill(path);
  });
  ctx.globalAlpha = 1;
}
