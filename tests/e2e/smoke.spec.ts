import { expect, test } from './helpers';

test('home page responds and has a top-level heading', async ({ page }) => {
  const response = await page.goto('/');

  expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test.describe('first visit', () => {
  test.use({ introLoader: true });

  test('a first visit reaches the home page', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    // The intro loader covers the page for a few seconds, then removes itself.
    await expect(page.locator('.loader')).toHaveCount(0, { timeout: 12_000 });
  });
});

test('unknown routes return 404', async ({ page }) => {
  const response = await page.goto('/this-page-does-not-exist/');

  expect(response?.status()).toBe(404);
});
