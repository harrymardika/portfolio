import type { Locator } from '@playwright/test';

import { expect, test } from './helpers';

test('English is served at / and Indonesian at /id/', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en-US');

  await page.goto('/id/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'id-ID');
});

test('every page declares hreflang alternates for both locales', async ({ page }) => {
  for (const path of ['/', '/id/']) {
    await page.goto(path);
    await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute('href', /\/$/);
    await expect(page.locator('link[rel="alternate"][hreflang="id"]')).toHaveAttribute('href', /\/id\/$/);
    await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveCount(1);
  }
});

test('switching language keeps the visitor on the same page', async ({ page }) => {
  for (const [from, to] of [
    ['/about/', '/id/about/'],
    ['/projects/decklify/', '/id/projects/decklify/'],
    ['/id/stats/', '/stats/'],
  ] as const) {
    await page.goto(from);
    const target = to.startsWith('/id/') ? 'id' : 'en';
    // From xl up the switch is in the info bar, which shows at the end of the page.
    await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
    await page.locator(`footer a[hreflang="${target}"]`).click();
    await expect(page).toHaveURL(new RegExp(`${to}$`));
    await expect(page.locator('html')).toHaveAttribute('lang', target === 'id' ? 'id-ID' : 'en-US');
  }
});

test('the language switch moves between locales and marks the current one', async ({ page }) => {
  await page.goto('/');
  await page.locator('footer a[hreflang="id"]').click();
  await expect(page).toHaveURL(/\/id\/$/);
  await expect(page.locator('footer a[hreflang="id"]')).toHaveAttribute('aria-current', 'true');

  await page.locator('footer a[hreflang="en"]').click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en-US');
});

test('a click on the knob between EN and ID switches the language, in the footer and in the menu', async ({
  page,
}) => {
  /** Clicks the middle of the knob; the link to the other language must be what is there. */
  const clickKnob = async (area: Locator, target: 'en' | 'id') => {
    const link = area.locator(`a[hreflang="${target}"]`);
    await link.scrollIntoViewIfNeeded();
    const [from, knob] = [await link.boundingBox(), await area.locator('[data-knob]').boundingBox()];
    if (!from || !knob) throw new Error('The language switch is not visible');
    const position = { x: knob.x + knob.width / 2 - from.x, y: knob.y + knob.height / 2 - from.y };
    await link.click({ position, timeout: 5000 });
  };

  await page.goto('/');
  await clickKnob(page.locator('footer'), 'id');
  await expect(page).toHaveURL(/\/id\/$/);
  await clickKnob(page.locator('footer'), 'en');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en-US');

  await page.getByRole('button', { name: 'Menu' }).click();
  await clickKnob(page.locator('#mobile-menu'), 'id');
  await expect(page).toHaveURL(/\/id\/$/);
});
