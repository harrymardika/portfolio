import { describe, expect, it } from 'bun:test';
import { BACKDROP_EDGE, HERO_EDGE, frontScale, wander } from '../../../src/lib/halftone/front';

const COLS = 400;
const ROWS = 40;

/** Every value of frontScale over a block of cells at one distance. */
const scales = (distance: number, edge: typeof HERO_EDGE, seed: number): number[] =>
  Array.from({ length: COLS * ROWS }, (_, i) =>
    frontScale(i % COLS, Math.floor(i / COLS), distance, edge, seed),
  );

describe.each([
  ['hero', HERO_EDGE],
  ['backdrop', BACKDROP_EDGE],
])('%s edge', (_, edge) => {
  it('has no dot at or beyond -ragged', () => {
    for (const seed of [1, 2]) {
      expect(Math.max(...scales(-edge.ragged, edge, seed))).toBe(0);
      expect(Math.max(...scales(-edge.ragged - 500, edge, seed))).toBe(0);
    }
  });

  it('has only full dots at or beyond feather + ragged', () => {
    for (const seed of [1, 2]) {
      expect(Math.min(...scales(edge.feather + edge.ragged, edge, seed))).toBe(1);
      expect(Math.min(...scales(edge.feather + edge.ragged + 500, edge, seed))).toBe(1);
    }
  });

  it('never shrinks a dot when the distance grows', () => {
    let previous = scales(-edge.ragged, edge, 1);
    for (let d = -edge.ragged + 20; d <= edge.feather + edge.ragged; d += 20) {
      const next = scales(d, edge, 1);
      expect(next.every((value, i) => value >= (previous[i] ?? 0))).toBe(true);
      previous = next;
    }
  });
});

describe('wander', () => {
  const values = Array.from({ length: 1000 }, (_, col) => wander(col, 1));

  it('stays in -1..1 and uses both sides', () => {
    expect(Math.min(...values)).toBeGreaterThanOrEqual(-1);
    expect(Math.max(...values)).toBeLessThanOrEqual(1);
    expect(Math.min(...values)).toBeLessThan(-0.5);
    expect(Math.max(...values)).toBeGreaterThan(0.5);
  });

  it('is smooth from column to column and depends on the seed', () => {
    const steps = values.slice(1).map((value, i) => Math.abs(value - (values[i] ?? 0)));
    expect(Math.max(...steps)).toBeLessThan(0.5);
    expect(wander(10, 1)).not.toBe(wander(10, 2));
  });
});
