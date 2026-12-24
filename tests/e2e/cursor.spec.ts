import { expect, test } from '@playwright/test';

const TARGET_STYLE =
  'position: fixed; top: 200px; left: 200px; width: 160px; height: 80px; z-index: 9999; background: transparent;';

test.describe('cursor label', () => {
  test('shows the data-cursor text over an element and hides it when the pointer leaves', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Hover is not available on touch devices.');
    await page.goto('/');
    await page.evaluate((style) => {
      const target = document.createElement('div');
      target.id = 'cursor-probe';
      target.setAttribute('data-cursor', 'View');
      target.setAttribute('style', style);
      document.body.append(target);
    }, TARGET_STYLE);

    const label = page.locator('[data-cursor-label]');
    await expect(label).toBeHidden();

    await page.mouse.move(250, 240);

    await expect(label).toBeVisible();
    await expect(label).toHaveText('View');
    await expect(label).toHaveAttribute('aria-hidden', 'true');

    await page.mouse.move(900, 600);

    await expect(label).toBeHidden();
  });

  test('stays hidden when reduced motion is requested', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Hover is not available on touch devices.');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await page.evaluate((style) => {
      const target = document.createElement('div');
      target.setAttribute('data-cursor', 'View');
      target.setAttribute('style', style);
      document.body.append(target);
    }, TARGET_STYLE);

    await page.mouse.move(250, 240);

    await expect(page.locator('[data-cursor-label]')).toBeHidden();
  });
});
