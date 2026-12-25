/** Intro loader (docs/13-v2-fidelity.md §3, T19.3): once per session, short, skippable, and optional. */
import { type Page } from '@playwright/test';
import {
  DISSOLVE_MS,
  LOADER_HOLD_MS,
  LOADER_LATEST_START_MS,
  LOADER_MAX_MS,
  LOADER_MOUNT_MS,
  LOADER_TOTAL_MS,
  MOTION_GRACE_MS,
} from '../../src/lib/loader/config';
import { expect, test } from './helpers';

/** Slack for a slow CI machine, on top of every limit that comes from the loader config. */
const SLACK = 1500;
/** The loader ends within LOADER_LATEST_START_MS + LOADER_MAX_MS of navigation start, plus slack. */
const GONE_WITHIN = { timeout: LOADER_LATEST_START_MS + LOADER_MAX_MS + SLACK };
/** The run up to loader:done may be trimmed on a slow machine by at most this share. */
const MIN_RUN_SHARE = 0.9;
/** Share of LOADER_HOLD_MS that "100%" must stay on screen. */
const MIN_HOLD_SHARE = 0.6;
/** Distinct numbers the count-up must show. */
const MIN_DISTINCT_VALUES = 25;
/** Largest rise between two numbers on screen, far below that of a count in coarse steps. */
const MAX_RISE = 10;
/** loader:done may come this long after LOADER_MAX_MS from T0 (the hard limit, plus slack). */
const DONE_SLACK_MS = 250;
/** Opacity at which the content counts as shown (rounding tolerance). */
const VISIBLE_OPACITY = 0.99;

const html = (page: Page) => page.locator('html');
const loader = (page: Page) => page.locator('.loader');

/** What recordLoader() stores in the page: timestamps of the "100%" phase and every number shown. */
interface LoaderRecord {
  first100: number | null;
  gone100: number | null;
  values: number[];
}

/** Records that the loader appeared, even if it is gone again when the test looks. */
async function watchLoader(page: Page): Promise<void> {
  await page.addInitScript(() => {
    new MutationObserver((_, observer) => {
      if (!document.querySelector('.loader')) return;
      document.documentElement.dataset['loaderSeen'] = '';
      observer.disconnect();
    }).observe(document, { childList: true, subtree: true });
  });
}

/**
 * Measures inside the page, so the test does not depend on how fast it polls: writes performance.now()
 * to data-loader-done when loader:done fires, and records when "100%" first shows and when it is
 * replaced, plus every number shown in .loader-percent (never repeated in a row).
 */
async function recordLoader(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const record: { first100: number | null; gone100: number | null; values: number[] } = {
      first100: null,
      gone100: null,
      values: [],
    };
    (window as unknown as { loaderRecord: typeof record }).loaderRecord = record;
    document.addEventListener('loader:done', () => {
      document.documentElement.dataset['loaderDone'] = String(performance.now());
    });
    let showing100 = false;
    new MutationObserver(() => {
      const label = document.querySelector('.loader-percent');
      const now = performance.now();
      const text = label ? (label.textContent ?? '').trim() : null;
      const value = text === null ? NaN : parseFloat(text);
      if (!Number.isNaN(value) && record.values.at(-1) !== value) record.values.push(value);
      const is100 = text === '100%';
      if (is100 && record.first100 === null) record.first100 = now;
      if (showing100 && !is100 && record.gone100 === null) record.gone100 = now;
      showing100 = is100;
    }).observe(document, { childList: true, subtree: true, characterData: true });
  });
}

async function readRecord(page: Page): Promise<LoaderRecord> {
  return page.evaluate(() => (window as unknown as { loaderRecord: LoaderRecord }).loaderRecord);
}

/** Waits for the whole run: right after `commit` there is no loader yet, so a count of 0 proves nothing. */
async function finished(page: Page): Promise<void> {
  await expect(html(page)).toHaveAttribute('data-loader-done', /.+/, GONE_WITHIN);
  await expect(loader(page)).toHaveCount(0, GONE_WITHIN);
}

const expectNoLoader = async (page: Page): Promise<void> => {
  await page.waitForLoadState('load');
  await expect(html(page)).not.toHaveAttribute('data-loader');
  await expect(html(page)).not.toHaveAttribute('data-loader-seen');
  await expect(loader(page)).toHaveCount(0);
};

/** Keeps the loader in its progress phase by never finishing a task it waits for. */
async function holdProgress(page: Page): Promise<void> {
  await page.route('**/', async (route) => {
    const response = await route.fetch();
    const body = (await response.text()).replace(/<body[^>]*>/, (tag) => `${tag}<i data-loader-wait></i>`);
    await route.fulfill({ response, body });
  });
}

// This file tests the loader itself, so it lets the loader show on every first visit.
test.use({ introLoader: true });

test.describe('loader', () => {
  test.beforeEach(async ({ page }) => watchLoader(page));

  test('shows once per session', async ({ page }) => {
    await page.goto('/');
    await expect(html(page)).toHaveAttribute('data-loader-seen', '');
    await expect(loader(page)).toHaveCount(0, GONE_WITHIN);
    await expect(html(page)).not.toHaveAttribute('data-loader');

    await page.reload();
    await expectNoLoader(page);
    await page.goto('/about/');
    await expectNoLoader(page);
  });

  test('is decorative and ends by itself when a task hangs', async ({ page }) => {
    await holdProgress(page);
    await page.goto('/', { waitUntil: 'commit' });

    await expect(loader(page)).toHaveAttribute('aria-hidden', 'true');
    await expect(loader(page)).toHaveCount(0, GONE_WITHIN);
    await expect(html(page)).not.toHaveAttribute('data-loader');
  });

  test('ends in time when fonts and images never load', async ({ page }) => {
    await page.route(/\.(woff2?|avif|webp|png|jpe?g)(\?.*)?$/, () => undefined);
    await page.goto('/', { waitUntil: 'commit' });

    await expect(html(page)).toHaveAttribute('data-loader-seen', '');
    await expect(loader(page)).toHaveCount(0, GONE_WITHIN);
    await expect(html(page)).not.toHaveAttribute('data-loader');
  });

  test('is skipped with Escape', async ({ page }) => {
    await holdProgress(page);
    await page.goto('/', { waitUntil: 'commit' });
    await expect(loader(page)).toBeAttached();

    await page.keyboard.press('Escape');

    await expect(loader(page)).toHaveCount(0, { timeout: 500 });
    await expect(html(page)).not.toHaveAttribute('data-loader');
  });

  test('is skipped with a click, which does not reach the page', async ({ page }) => {
    await holdProgress(page);
    await page.goto('/', { waitUntil: 'commit' });
    await expect(loader(page)).toBeAttached();

    await loader(page).click({ position: { x: 20, y: 20 } });

    await expect(loader(page)).toHaveCount(0, { timeout: 500 });
    await expect(page).toHaveURL(/\/$/);
  });

  test('does not show under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expectNoLoader(page);
  });

  for (const path of ['/this-page-does-not-exist/', '/print/cv/']) {
    test(`does not show on ${path}`, async ({ page }) => {
      await page.goto(path);
      await expectNoLoader(page);
    });
  }

  test('leaves no cover when the scripts fail to load', async ({ page }) => {
    await page.route('**/_astro/*.js', (route) => route.abort());
    await page.goto('/');

    await expect(html(page)).not.toHaveAttribute('data-loader', /.*/, GONE_WITHIN);
    await expect(loader(page)).toHaveCount(0);
  });

  test('runs from its start time to loader:done within the planned span', async ({ page }) => {
    await recordLoader(page);
    await page.goto('/', { waitUntil: 'commit' });
    await expect(html(page)).toHaveAttribute('data-loader-done', /.+/, GONE_WITHIN);

    const start = Number(await html(page).getAttribute('data-loader-start'));
    const done = Number(await html(page).getAttribute('data-loader-done'));
    expect(done - start).toBeGreaterThanOrEqual(MIN_RUN_SHARE * (LOADER_TOTAL_MS - DISSOLVE_MS));
    expect(done - start).toBeLessThanOrEqual(LOADER_MAX_MS + DONE_SLACK_MS);
  });

  test('shows 100% for the hold time before the canvas replaces it', async ({ page }) => {
    await recordLoader(page);
    await page.goto('/', { waitUntil: 'commit' });
    await finished(page);

    const { first100, gone100 } = await readRecord(page);
    expect(first100).not.toBeNull();
    expect(gone100).not.toBeNull();
    expect((gone100 ?? 0) - (first100 ?? 0)).toBeGreaterThanOrEqual(MIN_HOLD_SHARE * LOADER_HOLD_MS);
  });

  test('counts up to 100 in small rises that never fall', async ({ page }) => {
    await recordLoader(page);
    await page.goto('/', { waitUntil: 'commit' });
    await finished(page);

    const { values } = await readRecord(page);
    expect(new Set(values).size).toBeGreaterThanOrEqual(MIN_DISTINCT_VALUES);
    const rises = values.slice(1).map((value, index) => value - (values[index] ?? 0));
    expect(Math.min(...rises)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...rises)).toBeLessThanOrEqual(MAX_RISE);
    expect(values.at(-1)).toBe(100);
  });

  test('does not scroll while the loader covers the page', async ({ page, browserName, isMobile }) => {
    test.skip(browserName === 'webkit' && isMobile, 'Playwright has no wheel in mobile WebKit.');
    await page.goto('/', { waitUntil: 'commit' });
    await expect(loader(page)).toBeAttached();
    expect(await page.evaluate(() => document.documentElement.scrollHeight > window.innerHeight)).toBe(true);

    await page.mouse.wheel(0, 600);

    await expect(loader(page)).toBeAttached();
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });

  test('shows the content within the planned time when the scripts fail to load', async ({ page }) => {
    await page.route('**/_astro/*.js', (route) => route.abort());
    await page.goto('/', { waitUntil: 'commit' });

    const start = await html(page).getAttribute('data-loader-start');
    expect(start).not.toBeNull();
    // Returns the page time at which the cover is gone and the heading is shown, measured in the page.
    const contentWithin = LOADER_MOUNT_MS + MOTION_GRACE_MS + SLACK;
    const ready = await page.waitForFunction(
      (minOpacity: number) => {
        const root = document.documentElement;
        if (root.hasAttribute('data-loader') || document.querySelector('.loader')) return false;
        if (root.classList.contains('motion-ready')) return false;
        const h1 = document.querySelector('h1');
        if (!h1) return false;
        let opacity = 1;
        for (let node: Element | null = h1; node; node = node.parentElement) {
          opacity *= Number(getComputedStyle(node).opacity);
        }
        const rect = h1.getBoundingClientRect();
        const shown =
          opacity >= minOpacity &&
          getComputedStyle(h1).visibility !== 'hidden' &&
          rect.width > 0 &&
          rect.height > 0;
        return shown ? performance.now() : false;
      },
      VISIBLE_OPACITY,
      { timeout: contentWithin },
    );

    const shownAt = (await ready.jsonValue()) as number;
    expect(shownAt - Number(start)).toBeLessThanOrEqual(contentWithin);
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('does not exist', async ({ page }) => {
      await page.goto('/');

      await expect(html(page)).not.toHaveAttribute('data-loader');
      await expect(loader(page)).toHaveCount(0);
      await expect(page.locator('h1')).toBeVisible();
    });
  });
});
