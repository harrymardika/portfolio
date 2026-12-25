import { type Page } from '@playwright/test';
import { expect, test } from './helpers';

const bodyBackground = (page: Page) => page.evaluate(() => getComputedStyle(document.body).backgroundColor);

// Token values from src/styles/tokens.css (--bg, the body's color), as computed RGB.
const DARK_BG = 'rgb(26, 28, 28)';
const LIGHT_BG = 'rgb(243, 238, 228)';

test('is dark by default, even when the OS prefers light', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  expect(await bodyBackground(page)).toBe(DARK_BG);
});

test('stays dark when the OS prefers dark', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  expect(await bodyBackground(page)).toBe(DARK_BG);
});

test('the toggle switches to light and the choice survives a reload without a flash', async ({ page }) => {
  await page.goto('/');
  expect(await bodyBackground(page)).toBe(DARK_BG);

  // v2 (T18.2): the toggle lives in the menu, so open it first.
  await page.getByRole('button', { name: 'Menu' }).click();
  const toggle = page.locator('[data-theme-toggle]');
  await expect(toggle).toBeVisible();
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');

  await toggle.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  expect(await bodyBackground(page)).toBe(LIGHT_BG);

  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  expect(await bodyBackground(page)).toBe(LIGHT_BG);
});

test('the toggle label is translated', async ({ page }) => {
  await page.goto('/id/');
  await expect(page.locator('[data-theme-toggle]')).toHaveAttribute('aria-label', 'Ganti ke tema terang');
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the page still renders and the toggle stays hidden', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('[data-theme-toggle]')).toBeHidden();
  });
});
