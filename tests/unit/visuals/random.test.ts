import { describe, expect, it } from 'bun:test';

import { random, seedFrom } from '@/lib/visuals/random';

const draw = (generator: () => number, count: number): number[] =>
  Array.from({ length: count }, () => generator());

describe('seedFrom', () => {
  it('gives the same number for the same slug', () => {
    expect(seedFrom('aksara-jawa-yolo')).toBe(seedFrom('aksara-jawa-yolo'));
  });

  it('gives different numbers for different slugs', () => {
    expect(seedFrom('aksara-jawa-yolo')).not.toBe(seedFrom('bca-stock-lstm'));
    expect(seedFrom('a')).not.toBe(seedFrom('b'));
  });

  it('gives an unsigned 32-bit integer', () => {
    for (const slug of ['', 'a', 'aksara-jawa-yolo', 'bca-stock-lstm', 'ꦲꦤꦕꦫ']) {
      const seed = seedFrom(slug);
      expect(Number.isInteger(seed)).toBe(true);
      expect(seed).toBeGreaterThanOrEqual(0);
      expect(seed).toBeLessThanOrEqual(0xffff_ffff);
    }
  });
});

describe('random', () => {
  it('gives the same sequence for the same seed', () => {
    expect(draw(random(42), 20)).toEqual(draw(random(42), 20));
  });

  it('gives a different sequence for a different seed', () => {
    expect(draw(random(1), 5)).not.toEqual(draw(random(2), 5));
  });

  it('gives values in [0, 1)', () => {
    const values = draw(random(seedFrom('aksara-jawa-yolo')), 10_000);
    expect(values.filter((value) => !(value >= 0 && value < 1))).toEqual([]);
  });
});
