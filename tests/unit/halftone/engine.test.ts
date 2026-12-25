import { describe, expect, it } from 'bun:test';
import { frontScale, HERO_EDGE } from '../../../src/lib/halftone/front';
import { CELL, sample } from '../../../src/lib/halftone/grid';
import { dotLevel, type HalftoneMap } from '../../../src/lib/halftone/level';
import { placement } from '../../../src/lib/halftone/placement';
import { ease, light, moved } from '../../../src/lib/halftone/pose';
import { frontY } from '../../../src/lib/halftone/render';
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

describe('living picture', () => {
  const still = { time: 0, x: 0, y: 0 };
  const rect = { x: 100, y: 0, width: 400, height: 800 };

  it('covers its place at every moment, so no edge shows', () => {
    for (let time = 0; time < 40; time += 0.7) {
      for (const y of [-1, 0, 1]) {
        const now = moved(rect, { time, x: 0, y });
        expect(now.y).toBeLessThanOrEqual(rect.y);
        expect(now.y + now.height).toBeGreaterThanOrEqual(rect.y + rect.height);
      }
    }
  });

  it('drifts with time and leans away from the pointer', () => {
    expect(moved(rect, { ...still, time: 2 }).x).not.toBe(moved(rect, still).x);
    expect(moved(rect, { ...still, x: 1 }).x).toBeLessThan(moved(rect, still).x);
  });

  it('lights picture and background within 0..1 and changes with time', () => {
    const at = (time: number): Float32Array => {
      const levels = Float32Array.from({ length: 1200 }, (_, i) => (i % 3 ? i / 1200 : 0));
      light(levels, new Float32Array(1200).fill(0.3), 40, time);
      return levels;
    };
    expect(at(1).every((level) => level >= 0 && level <= 1)).toBe(true);
    expect(at(1)).not.toEqual(at(2));
    expect(at(1)).toEqual(at(1));
  });

  it('eases to exactly its target', () => {
    let value = 1;
    for (let i = 0; i < 200 && value > 0; i++) value = ease(value, 0, 33);
    expect(value).toBe(0);
  });
});

describe('scroll front', () => {
  const total = (y: number, scrolled: number): number => {
    let sum = 0;
    for (let col = 0; col < 500; col++) sum += frontScale(col, 1, frontY(800, scrolled) - y, HERO_EDGE, 1);
    return sum / 500;
  };

  it('keeps every dot whole before scrolling and far above the front', () => {
    expect(total(800, 0)).toBe(1);
    expect(total(10, 200)).toBe(1);
  });

  it('shrinks dots more lower down, and reaches higher with more scroll', () => {
    expect(total(400, 300)).toBeGreaterThan(total(500, 300));
    expect(total(400, 200)).toBeGreaterThan(total(400, 400));
  });

  it('starts at the foot of the screen with the first scroll', () => {
    expect(total(800, 120)).toBeLessThan(1);
  });

  it('stays within 100px below the section once it has caught up, and is gone soon after it', () => {
    for (let scrolled = 400; scrolled <= 900; scrolled += 50) {
      expect(total(800 - scrolled + 100, scrolled)).toBe(0);
      if (scrolled <= 700) expect(total(800 - scrolled - 150, scrolled)).toBeGreaterThan(0);
    }
    expect(total(0, 900)).toBe(0);
  });
});
