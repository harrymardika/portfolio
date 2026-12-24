import { describe, expect, it } from 'bun:test';

import { barLength } from '@/lib/visuals/scale';

describe('barLength', () => {
  it('is zero for a value of zero', () => {
    expect(barLength(0, 100, 200)).toBe(0);
  });

  it('is half the track for half of max', () => {
    expect(barLength(50, 100, 200)).toBe(100);
  });

  it('is the full track for max', () => {
    expect(barLength(100, 100, 200)).toBe(200);
  });

  it('is clamped to the track for a value above max', () => {
    expect(barLength(150, 100, 200)).toBe(200);
  });

  it('is clamped to zero for a negative value', () => {
    expect(barLength(-5, 100, 200)).toBe(0);
  });

  it('is zero when max is zero', () => {
    expect(barLength(10, 0, 200)).toBe(0);
    expect(barLength(0, 0, 200)).toBe(0);
  });

  it('rounds to two decimals', () => {
    expect(barLength(1, 3, 100)).toBe(33.33);
  });
});
