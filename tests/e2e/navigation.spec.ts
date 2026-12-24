import { expect, test } from '@playwright/test';

test.describe('mobile menu', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('opens, navigates, and marks the current page', async ({ page }) => {
    await page.goto('/');
    const button = page.getByRole('button', { name: 'Menu' });
    await expect(button).toBeVisible();
    await button.click();
    const menu = page.locator('#mobile-menu');
    await expect(menu).toBeVisible();
    await menu.getByRole('link', { name: 'About' }).click();
    await expect(page).toHaveURL(/\/about\/$/);

    await page.getByRole('button', { name: 'Menu' }).click();
    await expect(page.locator('#mobile-menu').getByRole('link', { name: 'About' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  test('closes with Escape', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Menu' }).click();
    await expect(page.locator('#mobile-menu')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#mobile-menu')).toBeHidden();
  });

  test('is translated on Indonesian pages', async ({ page }) => {
    await page.goto('/id/');
    await page.getByRole('button', { name: 'Menu' }).click();
    await expect(page.locator('#mobile-menu').getByRole('link', { name: 'Proyek' })).toHaveAttribute(
      'href',
      '/id/projects/',
    );
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('still opens', async ({ page }) => {
      await page.goto('/');
      await page.getByRole('button', { name: 'Menu' }).click();
      await expect(page.locator('#mobile-menu').getByRole('link', { name: 'Projects' })).toBeVisible();
    });
  });
});

test.describe('desktop', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('shows the navigation pill with its menu button, and the top panel instead of the phone links', async ({
    page,
  }) => {
    await page.goto('/');
    // v2 (T18.2): the pages live in the menu at every width, so the pill's button stays visible on desktop.
    await expect(page.getByRole('navigation', { name: 'Main' }).first()).toBeVisible();
    await expect(page.getByRole('button', { name: 'Menu' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Get in touch' })).toHaveCount(1);
    await expect(page.getByRole('link', { name: 'Get in touch' })).toBeVisible();
  });

  test('the menu lists the pages and the statistics link', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Menu' }).click();
    const menu = page.locator('#mobile-menu');
    await expect(menu.getByRole('link', { name: 'Projects' })).toBeVisible();
    await expect(menu.getByRole('link', { name: 'About' })).toBeVisible();
    await expect(menu.getByRole('link', { name: 'Site statistics' })).toBeVisible();
  });
});

test.describe('menu behaviour', () => {
  test('keeps focus inside while open and returns it on close', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Keyboard navigation is a desktop concern');
    await page.goto('/');
    const button = page.getByRole('button', { name: 'Menu' });
    await button.focus();
    await page.keyboard.press('Enter');
    const menu = page.locator('#mobile-menu');
    await expect(menu).toBeVisible();

    // More steps than the menu has items, so the cycle wraps at least once.
    for (let i = 0; i < 20; i++) {
      await page.keyboard.press('Tab');
      const inside = await page.evaluate(() => Boolean(document.activeElement?.closest('.menu-root')));
      expect(inside).toBe(true);
    }
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(button).toBeFocused();
  });

  test('closes on a click outside, without following what is underneath', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Menu' }).click();
    const menu = page.locator('#mobile-menu');
    await expect(menu).toBeVisible();
    const size = page.viewportSize();
    await page.mouse.click(8, (size?.height ?? 700) - 8);
    await expect(menu).toBeHidden();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole('button', { name: 'Menu' })).toBeFocused();
  });

  test('offers the downloads and the message page as buttons', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Menu' }).click();
    const menu = page.locator('#mobile-menu');
    await expect(menu.getByRole('link', { name: 'Download CV' })).toHaveAttribute('data-download', 'cv');
    await expect(menu.getByRole('link', { name: 'Portfolio PDF' })).toHaveAttribute(
      'data-download',
      'portfolio',
    );
    await expect(menu.getByRole('link', { name: 'Leave a message' })).toHaveAttribute('href', '/messages/');
  });
});

test('Ask Harry from the phone menu closes the menu and opens the chat', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'On desktop Ask Harry is in the side panel');
  await page.route('**/api/ask/health', (route) => route.fulfill({ json: { ok: true, enabled: true } }));
  await page.goto('/');
  await page.getByRole('button', { name: 'Menu' }).click();
  const menu = page.locator('#mobile-menu');
  await menu.getByRole('button', { name: 'Ask Harry', exact: true }).click();
  await expect(menu).toBeHidden();
  await expect(page.getByRole('dialog', { name: 'Ask Harry' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Menu' })).not.toBeFocused();
});
