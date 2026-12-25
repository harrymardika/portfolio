/** Intro loader (docs/13-v2-fidelity.md §3, T19.3): once per session, short, skippable, and optional. */
import { type Page } from '@playwright/test';
import { expect, test } from './helpers';

/** The loader ends within 2.5 s of navigation start; the rest is slack for a slow CI machine. */
const GONE_WITHIN = { timeout: 6000 };

const html = (page: Page) => page.locator('html');
const loader = (page: Page) => page.locator('.loader');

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
