import { describe, expect, it } from 'bun:test';
import { CURSOR_RADIUS, disturb, ease } from '../../../src/lib/halftone/disturb';
import { frontScale, HERO_EDGE } from '../../../src/lib/halftone/front';
import { CELL, sample } from '../../../src/lib/halftone/grid';
import { dotLevel, type HalftoneMap } from '../../../src/lib/halftone/level';
import { placement } from '../../../src/lib/halftone/placement';
import { bandRow, frontY } from '../../../src/lib/halftone/render';
import { transition } from '../../../src/lib/halftone/transition';

describe('grid', () => {
  it('uses 6px cells', () => {
    expect(CELL).toBe(6);
  });

  const map: HalftoneMap = { width: 2, height: 1, data: new Uint8Array([200, 0]), tone: 'ink' };

  it('leaves cells outside the picture and background cells empty, without edge tone', () => {
    const levels = sample(map, { x: 6, y: 0, width: 12, height: 6 }, 4, 1, 6, 'dark');
    expect(levels[0]).toBe(0);
    expect(levels[1]).toBeCloseTo(dotLevel(200, 'ink', 'dark'));
    expect(levels[2]).toBe(0);
    expect(levels[3]).toBe(0);
  });

  it('does not mix the background into a cell that is half picture', () => {
    const levels = sample(map, { x: 0, y: 0, width: 6, height: 6 }, 1, 1, 6, 'dark');
    expect(levels[0]).toBeCloseTo(dotLevel(200, 'ink', 'dark'));
  });

  it('returns an empty grid for a picture without size', () => {
    expect([...sample(map, { x: 0, y: 0, width: 0, height: 0 }, 2, 1, 6, 'dark')]).toEqual([0, 0]);
  });
});

describe('placement', () => {
  const wide = { width: 1440, height: 864 };
  const narrow = { width: 400, height: 800 };

  it('photo, wide: full height below 64px, centred at 52%', () => {
    expect(placement(0.5, wide, 'photo')).toEqual({ x: 1440 * 0.52 - 200, y: 64, width: 400, height: 800 });
  });

  it('photo, narrow: limited by width or 72% of the height, centred', () => {
    expect(placement(1, narrow, 'photo')).toEqual({
      x: (400 - 1.15 * 400) / 2,
      y: 64,
      width: 1.15 * 400,
      height: 1.15 * 400,
    });
    expect(placement(0.5, narrow, 'photo')).toEqual({ x: 56, y: 64, width: 288, height: 576 });
  });

  it('ink: covers the whole box, centred', () => {
    // A box wider than the picture: full width, cut at top and bottom.
    expect(placement(1.5, wide, 'ink')).toEqual({ x: 0, y: (864 - 960) / 2, width: 1440, height: 960 });
    // A box taller than the picture: full height, cut left and right.
    expect(placement(1.5, narrow, 'ink')).toEqual({ x: (400 - 1200) / 2, y: 0, width: 1200, height: 800 });
  });
});

describe('transition', () => {
  const cols = 40;
  const from = Float32Array.from({ length: cols * 30 }, (_, i) => (i % 7) / 7);
  const to = Float32Array.from({ length: cols * 30 }, (_, i) => (i % 11) / 11);
  const at = (progress: number, seed = 3): Float32Array => {
    const out = new Float32Array(from.length);
    transition(from, to, out, cols, progress, seed);
    return out;
  };

  it('is exactly the old frame at 0 and the new frame at 1', () => {
    expect(at(0)).toEqual(from);
    expect(at(1)).toEqual(to);
  });

  it('glitches in between, deterministically for a seed', () => {
    const middle = at(0.5);
    expect(middle).not.toEqual(from);
    expect(middle).not.toEqual(to);
    expect(at(0.5)).toEqual(middle);
    expect(at(0.5, 4)).not.toEqual(middle);
    expect(middle.every((v) => v >= 0 && v <= 1)).toBe(true);
  });
});

describe('disturbance', () => {
  const dot = (x: number, level: number) => ({ x, y: 0, level });

  it('grows and pushes near dots and shows empty cells', () => {
    const picture = dot(30, 0.4);
    disturb(picture, 0, 0, 1, 1, 1);
    expect(picture.level).toBeGreaterThan(0.4);
    expect(picture.x).toBeGreaterThan(30);
    const background = dot(30, 0);
    disturb(background, 0, 0, 1, 1, 1);
    expect(background.level).toBeGreaterThan(0.06);
  });

  it('does nothing outside the radius or without strength, and survives the exact centre', () => {
    const far = dot(CURSOR_RADIUS, 0.4);
    disturb(far, 0, 0, 1, 1, 1);
    expect(far).toEqual(dot(CURSOR_RADIUS, 0.4));
    const idle = dot(10, 0.4);
    disturb(idle, 0, 0, 0, 1, 1);
    expect(idle).toEqual(dot(10, 0.4));
    const centre = dot(0, 1);
    disturb(centre, 0, 0, 1, 1, 1);
    expect(Number.isFinite(centre.x) && centre.level <= 1).toBe(true);
  });

  it('eases out to exactly zero', () => {
    let strength = 1;
    for (let i = 0; i < 60 && strength > 0; i++) strength = ease(strength, 0, 33);
    expect(strength).toBe(0);
  });
});

describe('scroll front', () => {
  const total = (y: number, scrolled: number): number => {
    let sum = 0;
    for (let col = 0; col < 500; col++) sum += frontScale(col, 1, frontY(800, scrolled) - y, HERO_EDGE, 1);
    return sum / 500;
  };

  it('keeps every dot whole before scrolling and above the front', () => {
    expect(total(800, 0)).toBe(1);
    expect(total(10, 400)).toBe(1);
  });

  it('shrinks dots more lower down, and reaches higher with more scroll', () => {
    expect(total(600, 400)).toBeGreaterThan(total(700, 400));
    expect(total(400, 300)).toBeGreaterThan(total(400, 500));
  });

  it('leaves the lower part empty after half a screen of scroll', () => {
    expect(total(660, 400)).toBe(0);
  });

  it('only redraws rows from the first one a dot can shrink in', () => {
    expect(bandRow(800, 0, 6)).toBe(133);
    const row = bandRow(800, 400, 6);
    expect(total((row - 0.5) * 6, 400)).toBe(1);
    expect(bandRow(800, 800, 6)).toBe(0);
  });
});
