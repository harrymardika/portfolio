import { describe, expect, it } from 'bun:test';

import { LERP, lerp, OFFSET_Y } from '@/lib/cursor/follow';

describe('lerp', () => {
  it('moves the LERP share of the distance per step', () => {
    expect(lerp(0, 100)).toBeCloseTo(100 * LERP);
    expect(lerp(0, 100, 0.5)).toBe(50);
  });

  it('keeps moving the same share toward the target on each step', () => {
    let position = 0;
    for (let frame = 0; frame < 3; frame++) position = lerp(position, 100);
    expect(position).toBeCloseTo(100 * (1 - (1 - LERP) ** 3));
  });

  it('stays put when already at the target', () => {
    expect(lerp(42, 42)).toBe(42);
  });

  it('works with negative coordinates', () => {
    expect(lerp(-50, 0, 0.5)).toBe(-25);
  });
});

describe('cursor constants', () => {
  it('places the label 24px above the pointer', () => {
    expect(OFFSET_Y).toBe(24);
  });
});
