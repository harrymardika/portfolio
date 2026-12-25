/** Dots behind text are faded so the text keeps its contrast (tests/unit/halftone). */
import { smooth } from './hash';
import type { Theme } from './level';
import type { Rect } from './placement';

/** Alpha inside a quiet rect: low enough for both --fg and --muted text to stay at 4.5:1. */
export const QUIET_ALPHA = 0.12;
/** Alpha of the fixed backdrop. Only --fg text sits on it, so it may be stronger; the dark theme needs more. */
export const BACKDROP_ALPHA: Readonly<Record<Theme, number>> = { dark: 0.26, light: 0.16 };
const FALLOFF = 120;
/** Alpha values of the batched fills; index 0 is the quiet one. */
export const ALPHAS: readonly number[] = [0, 1, 2, 3, 4].map(
  (i) => QUIET_ALPHA + ((1 - QUIET_ALPHA) * i) / 4,
);

export function quietAlpha(x: number, y: number, rects: readonly Rect[]): number {
  let alpha = 1;
  for (const r of rects) {
    const dx = Math.max(r.x - x, 0, x - r.x - r.width);
    const dy = Math.max(r.y - y, 0, y - r.y - r.height);
    alpha = Math.min(alpha, QUIET_ALPHA + (1 - QUIET_ALPHA) * smooth(Math.hypot(dx, dy) / FALLOFF));
  }
  return alpha;
}

/** Index into ALPHAS, rounded down so a dot is never brighter than its exact alpha. */
export const bucketFor = (alpha: number): number =>
  Math.floor(((alpha - QUIET_ALPHA) / (1 - QUIET_ALPHA)) * (ALPHAS.length - 1) + 1e-6);
