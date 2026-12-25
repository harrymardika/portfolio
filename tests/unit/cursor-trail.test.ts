import { describe, expect, it } from 'bun:test';

import { cool, RADIUS, splat } from '../../src/lib/cursor/trail';
import { CELL } from '../../src/lib/halftone/grid';

const COLS = 60;
const field = (): Float32Array => new Float32Array(COLS * 60);
const middle = 30 * CELL;

describe('cursor trail', () => {
  it('lights only cells within the radius', () => {
    const heat = field();
    splat(heat, COLS, middle, middle);
    heat.forEach((value, i) => {
      const x = ((i % COLS) + 0.5) * CELL;
      const y = (Math.floor(i / COLS) + 0.5) * CELL;
      if (Math.hypot(x - middle, y - middle) >= RADIUS) expect(value).toBe(0);
    });
    expect(Math.max(...heat)).toBeGreaterThan(0.6);
  });

  it('stays inside the grid at the corner of the screen', () => {
    const heat = field();
    splat(heat, COLS, 0, 0);
    splat(heat, COLS, 60 * CELL, 60 * CELL);
    expect(heat).toHaveLength(COLS * 60);
    expect(heat.every((value) => value >= 0 && value <= 1)).toBe(true);
  });

  it('cools down to nothing, so the animation stops', () => {
    const heat = field();
    splat(heat, COLS, middle, middle);
    let steps = 0;
    while (cool(heat, 33) && steps < 200) steps++;
    expect(steps).toBeLessThan(60);
    expect(heat.every((value) => value === 0)).toBe(true);
  });
});
