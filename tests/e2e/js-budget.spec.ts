import { gzipSync } from 'node:zlib';

import { expect, test, publishedCaseStudies } from './helpers';

// Phase 19 budget (docs/13-v2-fidelity.md §3): JavaScript a visitor downloads per page, gzipped.
const KB = 1024;
const study = publishedCaseStudies()[0]?.slug ?? '';
const BUDGETS: [path: string, kb: number][] = [
  ['/', 30],
  ['/projects/', 20],
  [`/projects/${study}/`, 20],
  // The living first screen, as on the home page (ADR 0026).
  ['/about/', 25],
  ['/stats/', 20],
  ['/cv/', 20],
  ['/messages/', 20],
];

for (const [path, limit] of BUDGETS) {
  test(`${path} loads at most ${limit} KB of JavaScript`, async ({ page }) => {
    let bytes = 0;
    const pending: Promise<void>[] = [];
    page.on('response', (response) => {
      if (response.request().resourceType() !== 'script') return;
      pending.push(response.body().then((body) => void (bytes += gzipSync(body).length)));
    });
    await page.goto(path);
    // Lazy modules (smooth scrolling, the hero) load after `load`.
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1500);
    await Promise.all(pending);
    test.info().annotations.push({ type: 'js', description: `${(bytes / KB).toFixed(1)} KB` });
    expect(bytes).toBeGreaterThan(0);
    expect(bytes / KB).toBeLessThanOrEqual(limit);
  });
}
