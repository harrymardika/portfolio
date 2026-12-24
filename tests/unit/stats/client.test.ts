import { describe, expect, it } from 'bun:test';

import { isSummary } from '@/lib/stats/client';
import { summarySchema } from '@/lib/stats/summary';

const valid = {
  generatedAt: '2026-10-05T12:00:00.000Z',
  since: '2026-10-01',
  visitors: { total: 3, last30Days: 2 },
  pageviews: { total: 5, last30Days: 0 },
  downloads: { cv: 1, portfolio: 0 },
  topPages: [{ key: '/', count: 3 }],
  topReferrers: [],
  topCountries: [{ key: 'ID', count: 2 }],
};
const without = (key: keyof typeof valid): unknown =>
  Object.fromEntries(Object.entries(valid).filter(([name]) => name !== key));

const cases: [string, unknown][] = [
  ['the normal shape', valid],
  ['no data yet', { ...valid, since: null, topPages: [] }],
  ['null', null],
  ['a string', 'x'],
  ['an array', [valid]],
  ['an extra key', { ...valid, secret: 1 }],
  ['a missing key', without('downloads')],
  ['missing since', without('since')],
  ['a number for text', { ...valid, generatedAt: 1 }],
  ['a text count', { ...valid, visitors: { total: '3', last30Days: 2 } }],
  ['a negative count', { ...valid, downloads: { cv: -1, portfolio: 0 } }],
  ['a fraction', { ...valid, pageviews: { total: 1.5, last30Days: 0 } }],
  ['an unsafe integer', { ...valid, pageviews: { total: 2 ** 60, last30Days: 0 } }],
  ['NaN', { ...valid, pageviews: { total: Number.NaN, last30Days: 0 } }],
  ['an extra nested key', { ...valid, visitors: { total: 1, last30Days: 1, x: 1 } }],
  ['a list that is not an array', { ...valid, topPages: {} }],
  ['a bad list item', { ...valid, topPages: [{ key: 1, count: 1 }] }],
  ['an extra item key', { ...valid, topPages: [{ key: '/', count: 1, x: 1 }] }],
];

describe('isSummary', () => {
  it.each(cases)('agrees with summarySchema on %s', (_name, value) => {
    expect(isSummary(value)).toBe(summarySchema.safeParse(value).success);
  });

  it('accepts the normal shape and rejects HTML in place of numbers', () => {
    expect(isSummary(valid)).toBe(true);
    expect(isSummary({ visitors: '<img src=x>' })).toBe(false);
  });
});
