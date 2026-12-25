import { describe, expect, it } from 'bun:test';

import {
  DISSOLVE_MS,
  GRID_MS,
  LOADER_COUNT_MS,
  LOADER_HOLD_MS,
  LOADER_MAX_MS,
  LOADER_MIN_SCALE,
  LOADER_MOUNT_MS,
  LOADER_TOTAL_MS,
  LOGO_BUILD_MS,
  LOGO_HOLD_MS,
} from '@/lib/loader/config';
import {
  COUNT_WAIT_PERCENT,
  countCurve,
  type LoaderPlan,
  nextCount,
  type Phase,
  phaseAt,
  planLoader,
} from '@/lib/loader/timing';

/** The phases in order with their full durations, as the config defines them. */
const PHASE_ORDER: readonly (readonly [Phase, number])[] = [
  ['count', LOADER_COUNT_MS],
  ['hold', LOADER_HOLD_MS],
  ['logo', LOGO_BUILD_MS + LOGO_HOLD_MS],
  ['grid', GRID_MS],
  ['dissolve', DISSOLVE_MS],
];

const fullPlan = (): LoaderPlan => {
  const plan = planLoader(0);
  if (!plan) throw new Error('no plan without a mount delay');
  return plan;
};

const mountedPlan = (): LoaderPlan => {
  const plan = planLoader(LOADER_MOUNT_MS);
  if (!plan) throw new Error('no plan at the mount deadline');
  return plan;
};

describe('planLoader', () => {
  it('runs the full loader when the module mounts at once', () => {
    const plan = planLoader(0);
    expect(plan?.scale).toBe(1);
    expect(plan?.total).toBe(LOADER_TOTAL_MS);
  });

  it('ends by the hard limit for every mount delay up to the mount deadline', () => {
    const steps = 20;
    for (let step = 0; step <= steps; step += 1) {
      const mountDelay = (LOADER_MOUNT_MS * step) / steps;
      const plan = planLoader(mountDelay);
      expect(plan).not.toBeNull();
      expect(mountDelay + (plan?.total ?? Number.POSITIVE_INFINITY)).toBeLessThanOrEqual(LOADER_MAX_MS);
    }
  });

  it('still plays at the mount deadline', () => {
    expect(planLoader(LOADER_MOUNT_MS)).not.toBeNull();
  });

  it('gives up when less than the minimum share of the time is left', () => {
    const limit = LOADER_MAX_MS - LOADER_MIN_SCALE * LOADER_TOTAL_MS;
    expect(planLoader(limit - 1)).not.toBeNull();
    expect(planLoader(limit + 1)).toBeNull();
    expect(planLoader(LOADER_MAX_MS + LOADER_TOTAL_MS)).toBeNull();
  });

  it('keeps the full loader within the hard limit', () => {
    expect(LOADER_TOTAL_MS).toBeLessThanOrEqual(LOADER_MAX_MS);
  });
});

describe('phaseAt', () => {
  it('passes through all six phases in order at full scale', () => {
    const plan = fullPlan();
    let start = 0;
    for (const [phase, ms] of PHASE_ORDER) {
      expect(phaseAt(start, plan)).toEqual({ phase, progress: 0 });
      expect(phaseAt(start + ms / 2, plan)).toEqual({ phase, progress: 0.5 });
      start += ms;
    }
    expect(phaseAt(start, plan)).toEqual({ phase: 'done', progress: 1 });
  });

  it('passes through all phases in order on a shortened loader', () => {
    const plan = mountedPlan();
    let start = 0;
    for (const [phase, ms] of PHASE_ORDER) {
      const duration = ms * plan.scale;
      const found = phaseAt(start + duration / 2, plan);
      expect(found.phase).toBe(phase);
      expect(found.progress).toBeCloseTo(0.5);
      start += duration;
    }
    expect(phaseAt(plan.total, plan)).toEqual({ phase: 'done', progress: 1 });
  });

  it('clamps negative time to the start', () => {
    expect(phaseAt(-LOADER_COUNT_MS, fullPlan())).toEqual({ phase: 'count', progress: 0 });
  });

  it('is done from the total on', () => {
    const plan = fullPlan();
    expect(phaseAt(plan.total + LOADER_COUNT_MS, plan)).toEqual({ phase: 'done', progress: 1 });
  });
});

/** One 60 fps frame. */
const FRAME = 1000 / 60;

/** The counted values of a whole run, frame by frame; `readyAt` = ms at which the last task finishes. */
function countRun(plan: LoaderPlan, readyAt: number, frame = FRAME): number[] {
  const values = [0];
  let count = 0;
  for (let time = frame; ; time += frame) {
    const { phase, progress } = phaseAt(time, plan);
    if (phase !== 'count' && phase !== 'hold') return values;
    count = nextCount(count, { phase, progress, dt: frame, ready: time >= readyAt });
    values.push(Math.floor(count));
  }
}

const rises = (values: number[]): number[] =>
  values.slice(1).map((value, index) => value - (values[index] ?? 0));

describe('countCurve', () => {
  it('runs from 0 to 100, never falls and clamps outside the phase', () => {
    expect(countCurve(0)).toBe(0);
    expect(countCurve(1)).toBe(100);
    expect(countCurve(-1)).toBe(0);
    expect(countCurve(2)).toBe(100);
    for (let index = 1; index <= 1000; index += 1) {
      expect(countCurve(index / 1000)).toBeGreaterThanOrEqual(countCurve((index - 1) / 1000));
    }
  });

  it('is never much faster than its average', () => {
    for (let index = 1; index <= 1000; index += 1) {
      expect(countCurve(index / 1000) - countCurve((index - 1) / 1000)).toBeLessThanOrEqual(0.1301);
    }
  });
});

describe('nextCount', () => {
  const plans = [
    ['the full loader', fullPlan],
    ['the latest mount', mountedPlan],
  ] as const;

  for (const [name, plan] of plans) {
    it(`rises by at most 2 per frame to 100 on ${name}, whenever the tasks finish`, () => {
      for (const readyAt of [0, 500, plan().scale * LOADER_COUNT_MS, Number.POSITIVE_INFINITY]) {
        const values = countRun(plan(), readyAt);
        for (const rise of rises(values)) {
          expect(rise).toBeGreaterThanOrEqual(0);
          expect(rise).toBeLessThanOrEqual(2);
        }
        expect(values.at(-1)).toBe(100);
        // 100 stays on screen for a part of the hold.
        expect(values.filter((value) => value === 100).length).toBeGreaterThan(3);
      }
    });
  }

  it('shows almost every frame a new number', () => {
    expect(new Set(countRun(fullPlan(), 0)).size).toBeGreaterThan(75);
  });

  it(`waits at ${COUNT_WAIT_PERCENT} while a task is unfinished`, () => {
    let count = 0;
    for (let index = 0; index <= 200; index += 1) {
      const progress = Math.min(1, index / 100);
      count = nextCount(count, { phase: 'count', progress, dt: FRAME, ready: false });
    }
    expect(count).toBe(COUNT_WAIT_PERCENT);
  });

  it('catches up without a leap once the tasks are done', () => {
    const next = nextCount(20, { phase: 'count', progress: 1, dt: FRAME, ready: true });
    expect(next).toBeCloseTo(22);
  });

  it('does not leap after a stalled frame', () => {
    expect(nextCount(20, { phase: 'count', progress: 1, dt: 1000, ready: true })).toBeCloseTo(26);
  });

  it('never falls', () => {
    expect(nextCount(60, { phase: 'count', progress: 0.1, dt: FRAME, ready: true })).toBe(60);
    expect(nextCount(95, { phase: 'count', progress: 1, dt: FRAME, ready: false })).toBe(95);
    expect(nextCount(60, { phase: 'count', progress: 1, dt: -FRAME, ready: true })).toBe(60);
  });

  it('is 100 late in the hold phase however slow the frames were', () => {
    expect(nextCount(0, { phase: 'hold', progress: 0.5, dt: FRAME, ready: false })).toBe(100);
  });
});
