/**
 * WCAG 2.2 AA contrast for the text/background token pairs used by the design
 * (docs/03-design-system.md). Reads src/styles/tokens.css so a color change
 * that breaks readability fails `bun test`.
 */
import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const CSS = readFileSync(join(import.meta.dir, '../../src/styles/tokens.css'), 'utf8');

function block(selector: string): Record<string, string> {
  const start = CSS.indexOf(selector);
  const body = CSS.slice(CSS.indexOf('{', start) + 1, CSS.indexOf('}', start));
  return Object.fromEntries([...body.matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})/g)].map((m) => [m[1], m[2]]));
}

// Dark is the default (the base block); light overrides it with data-theme="light" (D28).
const dark = block(':root {');
const light = { ...dark, ...block(":root[data-theme='light']") };
// Print pages (data-print) keep the original palette so the PDFs never change (ADR 0018).
const print = block(':root[data-print]');
const ORIGINAL_PRINT = {
  'forest-ink': '#12302a',
  sage: '#eef3ef',
  surface: '#ffffff',
  ink: '#173d32',
  'ink-muted': '#3f5d52',
  line: '#d6e2d9',
  forest: '#173d32',
  amber: '#f2b134',
  'amber-deep': '#8a5a00',
  'on-forest': '#ffffff',
  'on-forest-muted': '#d3e2d9',
  'print-ink': '#000000',
};

function luminance(hex: string): number {
  const channels = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const [r, g, b] = channels.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)) as [
    number,
    number,
    number,
  ];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

/** [foreground, background, minimum ratio]. 4.5 = normal text. --accent is decoration only: no text pair. */
const PAIRS: [string, string, number][] = [
  ['fg', 'bg', 4.5],
  ['muted', 'bg', 4.5],
  ['fg', 'pill', 4.5],
  ['muted', 'pill', 4.5],
  ['chip-fg', 'chip', 4.5],
  ['panel-fg', 'panel', 4.5],
  // The accent as text (the contact title's last word) and the label that sits on the accent.
  ['accent-text', 'bg', 4.5],
  ['accent-text', 'pill', 4.5],
  ['on-accent', 'accent', 4.5],
];

/** Print pairs (the PDFs). */
const PRINT_PAIRS: [string, string, number][] = [
  ['ink', 'sage', 4.5],
  ['ink', 'surface', 4.5],
  ['ink-muted', 'sage', 4.5],
  ['ink-muted', 'surface', 4.5],
  ['forest-ink', 'sage', 4.5],
  ['amber-deep', 'sage', 4.5],
  ['amber-deep', 'surface', 4.5],
  ['on-forest', 'forest', 4.5],
  ['on-forest-muted', 'forest', 4.5],
  ['amber', 'forest', 4.5],
  ['forest', 'amber', 4.5],
  ['print-ink', 'surface', 4.5],
];

describe('token contrast (WCAG AA)', () => {
  it('found the tokens it needs', () => {
    for (const name of PAIRS.flatMap(([fg, bg]) => [fg, bg])) {
      expect(light[name], name).toBeDefined();
      expect(dark[name], name).toBeDefined();
    }
    for (const name of PRINT_PAIRS.flatMap(([fg, bg]) => [fg, bg])) expect(print[name], name).toBeDefined();
  });

  it('the accent is the same signal red in both themes (decoration only)', () => {
    expect(dark['accent']).toBe('#ff4d2e');
    expect(light['accent']).toBe('#ff4d2e');
  });

  it('print pages keep the original palette, so the PDFs do not change', () => {
    for (const [name, value] of Object.entries(ORIGINAL_PRINT)) expect(print[name], name).toBe(value);
  });

  for (const [theme, tokens] of [
    ['light', light],
    ['dark', dark],
  ] as const) {
    for (const [fg, bg, min] of PAIRS) {
      it(`${theme}: ${fg} on ${bg} ≥ ${min}:1`, () => {
        const ratio = contrast(tokens[fg] ?? '', tokens[bg] ?? '');
        expect(Number(ratio.toFixed(2))).toBeGreaterThanOrEqual(min);
      });
    }
  }

  for (const [fg, bg, min] of PRINT_PAIRS) {
    it(`print: ${fg} on ${bg} ≥ ${min}:1`, () => {
      expect(Number(contrast(print[fg] ?? '', print[bg] ?? '').toFixed(2))).toBeGreaterThanOrEqual(min);
    });
  }
});
