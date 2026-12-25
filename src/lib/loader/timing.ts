/** Pure progress and timing math of the intro loader. No DOM. */
import {
  DISSOLVE_MS,
  GRID_MS,
  LOADER_COUNT_MS,
  LOADER_HOLD_MS,
  LOADER_MAX_MS,
  LOADER_MIN_SCALE,
  LOADER_TOTAL_MS,
  LOGO_BUILD_MS,
  LOGO_HOLD_MS,
  MIN_EXIT_MS,
} from './config';

/** Steps [at, percent]: at = share 0..1 of the count phase, percent = whole number 0..100. */
export const COUNT_STEPS: readonly (readonly [at: number, percent: number])[] = [
  [0, 0],
  [0.18, 3],
  [0.26, 7],
  [0.31, 18],
  [0.4, 21],
  [0.47, 38],
  [0.58, 44],
  [0.63, 61],
  [0.72, 67],
  [0.78, 83],
  [0.88, 91],
  [0.95, 97],
  [1, 100],
];

/** The percent of the last step whose `at` is at or before `progress`. */
function stepAt(progress: number): number {
  return COUNT_STEPS.reduce((percent, [at, value]) => (at <= progress ? value : percent), 0);
}

/**
 * The percentage to show: monotonic, never ahead of the real progress (`done` of `total` tasks), paced by
 * the count steps over the count phase (`progress` 0..1), and forced to 100 when the phase is over.
 */
export function shownPercent(previous: number, done: number, total: number, progress: number): number {
  if (progress >= 1) return 100;
  const real = total > 0 ? Math.floor((100 * done) / total) : 100;
  return Math.max(previous, Math.min(real, stepAt(progress)));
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
export function planLoader(mountDelay: number): LoaderPlan | null {
  const scale = Math.min(1, (LOADER_MAX_MS - mountDelay) / LOADER_TOTAL_MS);
  if (scale < LOADER_MIN_SCALE) return null;
  return { scale, total: LOADER_TOTAL_MS * scale };
}

/** The phases in order, with their full (unscaled) durations. */
const PHASES: readonly { readonly phase: Exclude<Phase, 'done'>; readonly ms: number }[] = [
  { phase: 'count', ms: LOADER_COUNT_MS },
  { phase: 'hold', ms: LOADER_HOLD_MS },
  { phase: 'logo', ms: LOGO_BUILD_MS + LOGO_HOLD_MS },
  { phase: 'grid', ms: GRID_MS },
  { phase: 'dissolve', ms: DISSOLVE_MS },
];

/** elapsed = ms since the mount. progress = 0..1 inside that phase; 'logo' spans build and hold. */
export function phaseAt(elapsed: number, plan: LoaderPlan): { phase: Phase; progress: number } {
  const time = Math.max(0, elapsed);
  if (time >= plan.total) return { phase: 'done', progress: 1 };
  let start = 0;
  for (const { phase, ms } of PHASES) {
    const duration = ms * plan.scale;
    if (time < start + duration) return { phase, progress: (time - start) / duration };
    start += duration;
  }
  return { phase: 'done', progress: 1 };
}
