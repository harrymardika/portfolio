/**
 * What the statistics page needs in the browser: the endpoint, a check of the response, and the
 * formatters. No Zod here (it was 24 KB gzip of the page); `isSummary` is as strict as `summarySchema`.
 */
import { LOCALE_TAGS, type Locale } from '@/lib/i18n/locales';

import type { Summary } from './summary';

/** Read by the statistics page; Caddy routes /api/stats/* to the stats service. */
export const STATS_SUMMARY_URL = '/api/stats/summary';

type Check = (value: unknown) => boolean;

/** An object with exactly these keys, each passing its check (like z.strictObject). */
const shape =
  (checks: Record<string, Check>): Check =>
  (value) =>
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value) &&
    Object.keys(value).every((key) => Object.hasOwn(checks, key)) &&
    Object.entries(checks).every(([key, check]) => check((value as Record<string, unknown>)[key]));

const text: Check = (value) => typeof value === 'string';
const count: Check = (value) => Number.isSafeInteger(value) && (value as number) >= 0;
const period = shape({ total: count, last30Days: count });
const ranked: Check = (value) => Array.isArray(value) && value.every(shape({ key: text, count }));

const summary = shape({
  generatedAt: text,
  since: (value) => value === null || typeof value === 'string',
  visitors: period,
  pageviews: period,
  downloads: shape({ cv: count, portfolio: count }),
  topPages: ranked,
  topReferrers: ranked,
  topCountries: ranked,
});

export const isSummary = (value: unknown): value is Summary => summary(value);

/** 1234 → "1,234" (en) / "1.234" (id). */
export function formatCount(value: number, locale: Locale): string {
  return new Intl.NumberFormat(LOCALE_TAGS[locale]).format(value);
}

/** "ID" → "Indonesia" (en) / "Indonesia" (id); unknown codes are returned unchanged. */
export function countryName(code: string, locale: Locale): string {
  try {
    return new Intl.DisplayNames([LOCALE_TAGS[locale]], { type: 'region' }).of(code) ?? code;
  } catch {
    return code;
  }
}

/** "2026-10-05" → "Oct 2026" / "Okt 2026". */
export function formatSince(day: string, locale: Locale): string {
  return new Intl.DateTimeFormat(LOCALE_TAGS[locale], {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${day}T00:00:00Z`));
}
