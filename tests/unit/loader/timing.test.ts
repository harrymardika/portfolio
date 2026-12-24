import { describe, expect, it } from 'bun:test';

import {
  DISSOLVE_MS,
  GRID_MS,
  LOADER_MAX_MS,
  LOADER_MIN_MS,
  LOADER_PROGRESS_END_MS,
} from '@/lib/loader/config';
import { planExit, shownPercent } from '@/lib/loader/timing';

describe('shownPercent', () => {
  it('never runs ahead of the real progress', () => {
    expect(shownPercent(0, 1, 4, LOADER_MIN_MS)).toBe(25);
    expect(shownPercent(0, 0, 4, LOADER_MIN_MS)).toBe(0);
  });

  it('is paced over the minimum duration even when everything is ready', () => {
    expect(shownPercent(0, 4, 4, LOADER_MIN_MS / 2)).toBe(50);
    expect(shownPercent(0, 4, 4, LOADER_MIN_MS)).toBe(100);
  });

  it('never goes back', () => {
    expect(shownPercent(60, 1, 4, 700)).toBe(60);
  });

  it('is forced to 100 at the deadline', () => {
    expect(shownPercent(10, 0, 4, LOADER_PROGRESS_END_MS)).toBe(100);
  });
});

describe('planExit', () => {
  it('uses the full grid and dissolve durations when there is time', () => {
    expect(planExit(LOADER_MIN_MS)).toEqual({ gridMs: GRID_MS, dissolveMs: DISSOLVE_MS });
  });

  it('shrinks both phases so that the loader still ends in time', () => {
    const start = LOADER_MAX_MS - 500;
    const plan = planExit(start);
    expect(plan).not.toBeNull();
    expect(start + (plan?.gridMs ?? 0) + (plan?.dissolveMs ?? 0)).toBeCloseTo(LOADER_MAX_MS);
  });

  it('gives up when there is no time left', () => {
    expect(planExit(LOADER_MAX_MS - 100)).toBeNull();
    expect(planExit(LOADER_MAX_MS + 1000)).toBeNull();
  });
});
