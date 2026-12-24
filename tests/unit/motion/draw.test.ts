import { describe, expect, it } from 'bun:test';

import { drawProgress } from '@/lib/motion/draw';

describe('drawProgress', () => {
  const viewport = 1000;

  it('is 0 when the top is at or below 80% of the viewport', () => {
    expect(drawProgress(800, viewport)).toBe(0);
    expect(drawProgress(950, viewport)).toBe(0);
  });

  it('is 1 when the top is at or above 40% of the viewport', () => {
    expect(drawProgress(400, viewport)).toBe(1);
    expect(drawProgress(-300, viewport)).toBe(1);
  });

  it('is linear between the boundaries', () => {
    expect(drawProgress(600, viewport)).toBeCloseTo(0.5);
    expect(drawProgress(700, viewport)).toBeCloseTo(0.25);
    expect(drawProgress(500, viewport)).toBeCloseTo(0.75);
  });

  it('stays within [0, 1] outside the range', () => {
    expect(drawProgress(5000, viewport)).toBe(0);
    expect(drawProgress(-5000, viewport)).toBe(1);
  });

  it('returns 1 for a zero or negative viewport', () => {
    expect(drawProgress(500, 0)).toBe(1);
    expect(drawProgress(500, -10)).toBe(1);
  });
});
