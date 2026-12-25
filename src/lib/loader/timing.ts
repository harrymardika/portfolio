/** Pure progress and timing math of the intro loader. No DOM. */
import {
  DISSOLVE_MS,
  GRID_MS,
  LOADER_MAX_MS,
  LOADER_MIN_MS,
  LOADER_PROGRESS_END_MS,
  MIN_EXIT_MS,
} from './config';

/**
 * The percentage to show: monotonic, never ahead of the real progress (`done` of `total` tasks), paced
 * over the minimum duration, and forced to 100 at the deadline.
 */
export function shownPercent(previous: number, done: number, total: number, elapsed: number): number {
  if (elapsed >= LOADER_PROGRESS_END_MS) return 100;
  const real = total > 0 ? Math.floor((100 * done) / total) : 100;
  const paced = Math.floor((100 * elapsed) / LOADER_MIN_MS);
  return Math.max(previous, Math.min(100, real, paced));
}

export interface ExitPlan {
  readonly gridMs: number;
  readonly dissolveMs: number;
}

/** Durations of the grid and dissolve phases when they start at `now`, or null if there is no time. */
export function planExit(now: number): ExitPlan | null {
  const total = Math.min(GRID_MS + DISSOLVE_MS, LOADER_MAX_MS - now);
  if (total < MIN_EXIT_MS) return null;
  const gridMs = (total * GRID_MS) / (GRID_MS + DISSOLVE_MS);
  return { gridMs, dissolveMs: total - gridMs };
}

export type Phase = 'count' | 'hold' | 'logo' | 'grid' | 'dissolve' | 'done';

export interface LoaderPlan {
  /** 0..1, applied to all six durations. */
  readonly scale: number;
  /** LOADER_TOTAL_MS * scale. */
  readonly total: number;
}

/** mountDelay = ms from T0 to the mount of the module. Null when scale < LOADER_MIN_SCALE. */
export function planLoader(_mountDelay: number): LoaderPlan | null {
  throw new Error('Not implemented (T21.1a)');
}

/** elapsed = ms since the mount. progress = 0..1 inside that phase; 'logo' spans build and hold. */
export function phaseAt(_elapsed: number, _plan: LoaderPlan): { phase: Phase; progress: number } {
  throw new Error('Not implemented (T21.1a)');
}

/** Steps [at, percent]: at = share 0..1 of the count phase, percent = whole number 0..100. */
export const COUNT_STEPS: readonly (readonly [at: number, percent: number])[] = [];
