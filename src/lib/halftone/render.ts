/**
 * Draws one grid of dot levels, one fill per alpha bucket. The picture stays fixed on the screen while the
 * page scrolls; a ragged front shrinks the dots along the lower edge of the section it belongs to.
 */
import { frontScale, HERO_EDGE } from './front';
import { MAX_DOT } from './level';
import { ALPHAS } from './quiet';

const MIN_LEVEL = 0.06;
/** Below this radius in px a square of the same area looks the same and is much cheaper than an arc. */
const ARC_RADIUS = 1.2;
/** Px the front climbs for every px scrolled, until it has caught up with the edge of the section. */
const RISE = 2.1;
/** Then it stays this far above that edge. Its longest dots reach HERO_EDGE.ragged - TRAIL px below it. */
const TRAIL = 70;
/** Px below the section at which the front rests: far enough to touch no dot. */
const REST = HERO_EDGE.feather + HERO_EDGE.ragged;
/** This wander line swings almost fully to both sides, also within the few columns of a phone. */
const SEED = 2;

/** Where the front is on the screen, for a section `height` px high whose top has scrolled away `scrolled` px. */
export const frontY = (height: number, scrolled: number): number =>
  height + REST - Math.min(RISE * scrolled, scrolled + REST + TRAIL);

export interface Picture {
  levels: Float32Array;
  cols: number;
  cell: number;
  width: number;
  height: number;
  colour: string;
  /** Alpha bucket of every cell of the section at rest. They move with its text, not with the picture. */
  buckets: Uint8Array;
  /** Height of the section, and how far its top has scrolled away. */
  stage: number;
  scrolled: number;
}

export function render(ctx: CanvasRenderingContext2D, picture: Picture): void {
  const { levels, cols, cell, width, height, buckets, stage, scrolled } = picture;
  const paths = ALPHAS.map(() => new Path2D());
  const front = frontY(stage, scrolled);
  const shift = Math.round(scrolled / cell) * cols;
  // Rows further below the front than the edge wanders are empty.
  const end = Math.min(levels.length, Math.max(0, Math.ceil((front + HERO_EDGE.ragged) / cell)) * cols);
  const solid = front - REST;
  for (let i = 0; i < end; i++) {
    const col = i % cols;
    const row = (i - col) / cols;
    const x = (col + 0.5) * cell;
    const y = (row + 0.5) * cell;
    const level = levels[i] ?? 0;
    if (level < MIN_LEVEL) continue;
    const scale = y <= solid ? 1 : frontScale(col, row, front - y, HERO_EDGE, SEED);
    if (scale <= 0) continue;
    const radius = (scale * level * cell * MAX_DOT) / 2;
    const path = paths[buckets[i + shift] ?? ALPHAS.length - 1];
    if (radius < ARC_RADIUS) {
      const side = radius * Math.sqrt(Math.PI);
      path?.rect(x - side / 2, y - side / 2, side, side);
    } else {
      path?.moveTo(x + radius, y);
      path?.arc(x, y, radius, 0, Math.PI * 2);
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
