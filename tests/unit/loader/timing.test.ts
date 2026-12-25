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
  COUNT_STEPS,
  type LoaderPlan,
  type Phase,
  phaseAt,
  planLoader,
  shownPercent,
} from '@/lib/loader/timing';

/** The phases in order with their full durations, as the config defines them. */
const PHASE_ORDER: readonly (readonly [Phase, number])[] = [
  ['count', LOADER_COUNT_MS],
  ['hold', LOADER_HOLD_MS],
  ['logo', LOGO_BUILD_MS + LOGO_HOLD_MS],
  ['grid', GRID_MS],
  ['dissolve', DISSOLVE_MS],
];

/** The percent of the last count step at or before `progress`. */
const stepAt = (progress: number): number =>
  COUNT_STEPS.reduce((percent, [at, value]) => (at <= progress ? value : percent), 0);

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

describe('COUNT_STEPS', () => {
  it('is monotonic, has at least 12 steps and runs from 0 to 100', () => {
    expect(COUNT_STEPS.length).toBeGreaterThanOrEqual(12);
    for (let index = 1; index < COUNT_STEPS.length; index += 1) {
      const [previousAt, previousPercent] = COUNT_STEPS[index - 1] ?? [0, 0];
      const [at, percent] = COUNT_STEPS[index] ?? [0, 0];
      expect(at).toBeGreaterThan(previousAt);
      expect(percent).toBeGreaterThanOrEqual(previousPercent);
    }
    expect(COUNT_STEPS[0]).toEqual([0, 0]);
    expect(COUNT_STEPS[COUNT_STEPS.length - 1]).toEqual([1, 100]);
  });
});

describe('shownPercent', () => {
  it('never runs ahead of the real progress', () => {
    for (let index = 0; index < 10; index += 1) {
      const progress = index / 10;
      expect(shownPercent(0, 1, 4, progress)).toBeLessThanOrEqual(25);
      expect(shownPercent(0, 0, 4, progress)).toBe(0);
    }
  });

  it('follows the count steps when every task is already done', () => {
    for (const progress of [0, 0.1, 0.3, 0.5, 0.9, 0.99]) {
      expect(shownPercent(0, 4, 4, progress)).toBe(stepAt(progress));
    }
  });

  it('never goes back', () => {
    expect(shownPercent(60, 1, 4, 0.5)).toBe(60);
  });

  it('never decreases over the count phase', () => {
    let percent = 0;
    for (let index = 0; index <= 100; index += 1) {
      const next = shownPercent(percent, Math.min(4, Math.floor(index / 10)), 4, index / 100);
      expect(next).toBeGreaterThanOrEqual(percent);
      percent = next;
    }
  });

  it('is 100 at the end of the count phase even when a task hangs', () => {
    expect(shownPercent(0, 0, 4, 1)).toBe(100);
  });

  it('counts a total of zero as fully done', () => {
    expect(shownPercent(0, 0, 0, 0.5)).toBe(stepAt(0.5));
  });
});
