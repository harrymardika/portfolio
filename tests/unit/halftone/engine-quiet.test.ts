/** Text over the brightest possible dot in a quiet area must stay at WCAG AA (4.5:1). */
import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ALPHAS, bucketFor, QUIET_ALPHA, quietAlpha } from '../../../src/lib/halftone/quiet';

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
