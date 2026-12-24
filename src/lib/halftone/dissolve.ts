/** Dots drop out from the bottom edge while the container scrolls up out of view. */
import { clamp01, hash } from './hash';

/** Share of the height that is dissolving when the container has fully left the view. */
const REACH = 0.7;
/** Distance from the dissolve front to where every dot is gone, in px. */
const FEATHER = 200;

/** `scrolled` is how far the container top is above the viewport top, in px. */
export function dissolved(col: number, row: number, y: number, height: number, scrolled: number): boolean {
  if (scrolled <= 0 || height <= 0) return false;
  const front = height * (1 - REACH * clamp01(scrolled / height));
  return hash(col, row, 7) < clamp01((y - front) / FEATHER);
}
