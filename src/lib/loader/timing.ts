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
} from './config';

/** Share of smoothstep in the count curve, the rest is linear: the peak speed is 1.3 times the average. */
const COUNT_EASE = 0.6;
/** The count waits here while a loading task is unfinished. */
export const COUNT_WAIT_PERCENT = 90;
/** Fastest rise, in percent per ms: 2 per frame at 60 fps. */
const COUNT_MAX_RATE = 0.12;
/** A longer frame counts as this much, so a stalled page does not make the number leap. */
const COUNT_MAX_FRAME_MS = 50;
/** Share of the hold phase after which 100 shows, however slow the frames were. */
const COUNT_HOLD_DEADLINE = 0.5;

/** The percent (0..100, fractional) the count aims for at `progress` (0..1) of the count phase. */
export function countCurve(progress: number): number {
  const p = Math.min(1, Math.max(0, progress));
  return 100 * ((1 - COUNT_EASE) * p + COUNT_EASE * p * p * (3 - 2 * p));
}

export interface CountFrame {
  readonly phase: 'count' | 'hold';
  /** 0..1 inside that phase. */
  readonly progress: number;
  /** ms since the previous frame. */
  readonly dt: number;
  /** All loading tasks are finished. */
  readonly ready: boolean;
}

/**
 * The next value of the count (fractional, show it rounded down): it follows the curve, waits at
 * COUNT_WAIT_PERCENT for unfinished tasks, catches up at a limited rate and never falls. The hold phase
 * aims for 100 even when a task hangs.
 */
export function nextCount(previous: number, { phase, progress, dt, ready }: CountFrame): number {
  if (phase === 'hold' && progress >= COUNT_HOLD_DEADLINE) return 100;
  let target = 100;
  if (phase === 'count') target = Math.min(countCurve(progress), ready ? 100 : COUNT_WAIT_PERCENT);
  const reachable = previous + COUNT_MAX_RATE * Math.min(Math.max(0, dt), COUNT_MAX_FRAME_MS);
  return Math.max(previous, Math.min(target, reachable));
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
