/** Text over the brightest possible dot in a quiet area must stay at WCAG AA (4.5:1). */
import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { backdropScale } from '../../../src/lib/halftone/backdrop';
import { ALPHAS, BACKDROP_ALPHA, bucketFor, QUIET_ALPHA, quietAlpha } from '../../../src/lib/halftone/quiet';

const CSS = readFileSync(join(import.meta.dir, '../../../src/styles/tokens.css'), 'utf8');

function token(selector: string, name: string): number[] {
  const start = CSS.indexOf(selector);
  const body = CSS.slice(start, CSS.indexOf('}', start));
  const hex = new RegExp(`--${name}:\\s*#([0-9a-fA-F]{6})`).exec(body)?.[1];
  if (!hex) throw new Error(`--${name} not found in ${selector}`);
  return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
}

function luminance(rgb: number[]): number {
  const [r = 0, g = 0, b = 0] = rgb.map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: number[], b: number[]): number {
  const [lo = 0, hi = 0] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (hi + 0.05) / (lo + 0.05);
}

describe('quiet areas', () => {
  for (const [theme, selector] of [
    ['dark', ':root {'],
    ['light', ":root[data-theme='light']"],
  ] as const) {
    for (const text of ['fg', 'muted']) {
      it(`${theme}: ${text} text over a quiet dot keeps 4.5:1`, () => {
        const fg = token(selector, 'fg');
        const bg = token(selector, 'bg');
        const dot = bg.map((c, i) => c + ((fg[i] ?? 0) - c) * QUIET_ALPHA);
        expect(contrast(token(selector, text), dot)).toBeGreaterThanOrEqual(4.5);
      });
    }
    it(`${theme}: fg text over a backdrop dot keeps 4.5:1`, () => {
      const fg = token(selector, 'fg');
      const dot = token(selector, 'bg').map((c, i) => c + ((fg[i] ?? 0) - c) * BACKDROP_ALPHA[theme]);
      expect(contrast(fg, dot)).toBeGreaterThanOrEqual(4.5);
    });
  }

  const rects = [{ x: 100, y: 100, width: 200, height: 50 }];

  it('is quiet inside, full beyond the falloff, and soft between', () => {
    expect(QUIET_ALPHA).toBeLessThanOrEqual(0.16);
    expect(quietAlpha(150, 120, rects)).toBe(QUIET_ALPHA);
    expect(quietAlpha(421, 120, rects)).toBe(1);
    expect(quietAlpha(330, 120, rects)).toBeGreaterThan(QUIET_ALPHA);
    expect(quietAlpha(330, 120, rects)).toBeLessThan(1);
    expect(quietAlpha(0, 0, [])).toBe(1);
  });

  it('puts alpha in buckets without ever brightening', () => {
    expect(ALPHAS[bucketFor(QUIET_ALPHA)]).toBe(QUIET_ALPHA);
    expect(ALPHAS[bucketFor(1)]).toBe(1);
    expect(ALPHAS[bucketFor(0.5)]).toBeLessThanOrEqual(0.5);
  });
});

describe('backdrop behind "What I do"', () => {
  const top = 100;
  const bottom = 1000;
  const COLS = Array.from({ length: 320 }, (_, col) => col);
  const scales = (y: number) => COLS.map((col) => backdropScale(col, col % 7, y, top, bottom));

  it('has no dot at or beyond either edge of the zone', () => {
    for (const y of [-500, top - 1, top, bottom, bottom + 1, 2000])
      expect(scales(y).every((scale) => scale === 0)).toBe(true);
  });

  it('has full dots in the middle', () => {
    expect(scales((top + bottom) / 2).every((scale) => scale === 1)).toBe(true);
  });

  // The canvas draws a dot of radius up to 3 px around its centre.
  it('never lets a dot reach across an edge', () => {
    for (let d = 0; d <= 240; d += 0.5)
      for (const y of [top + d, bottom - d]) expect(Math.max(...scales(y)) * 3).toBeLessThanOrEqual(d);
  });
});
