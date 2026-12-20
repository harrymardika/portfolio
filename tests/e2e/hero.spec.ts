import { expect, test } from '@playwright/test';

const hero = 'section[aria-labelledby="hero-title"]';

test('the hero shows the role, the name as H1, and the tagline from profile.yaml', async ({ page }) => {
  await page.goto('/');
  const section = page.locator(hero);

  // D19: the owner's name is the H1, split over two lines; the role is the label above it.
  await expect(section.getByRole('heading', { level: 1 })).toHaveText('Harry Mardika');
  await expect(section.getByText('AI Product Manager', { exact: true })).toBeVisible();
  await expect(section.getByText(/^I turn real user problems/)).toBeVisible();
  // D42: the hero has no download buttons; they live in the top panel and the contact section.
  await expect(section.locator('a[data-download]')).toHaveCount(0);
});

test('the hero is translated on /id/', async ({ page }) => {
  await page.goto('/id/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Harry Mardika');
  await expect(page.locator(hero).getByText('AI Product Manager', { exact: true })).toBeVisible();
  await expect(page.locator(hero).getByText(/^Saya mengubah masalah nyata/)).toBeVisible();
});

test('the aksara box is decorative and hidden from screen readers', async ({ page }) => {
  await page.goto('/');
  const box = page.locator(`${hero} [aria-hidden="true"]`).filter({ hasText: 'HA · AKSARA' });
  await expect(box).toHaveCount(1);
  await expect(box.getByText('ꦲ')).toBeAttached();
});

test('the dot field draws one decorative canvas after load, with JavaScript', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-hero-field] canvas')).toHaveCount(1, { timeout: 5000 });
  await expect(page.locator('[data-hero-field] canvas')).toHaveAttribute('aria-hidden', 'true');
});

test('reduced motion creates no dot canvas and keeps the page', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.waitForLoadState('load');
  await page.waitForTimeout(500);
  await expect(page.locator('[data-hero-field] canvas')).toHaveCount(0);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Harry Mardika');
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the name, role and tagline are visible and no canvas is added', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator(hero).getByText('AI Product Manager', { exact: true })).toBeVisible();
    await expect(page.locator('[data-hero-field] canvas')).toHaveCount(0);
  });
});

test('largest contentful paint stays under 2.5 s', async ({ page }) => {
  await page.goto('/');
  const lcp = await page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        new PerformanceObserver((list) => {
          const entries = list.getEntries();
          resolve(entries[entries.length - 1]?.startTime ?? 0);
        }).observe({ type: 'largest-contentful-paint', buffered: true });
      }),
  );
  expect(lcp).toBeGreaterThan(0);
  expect(lcp).toBeLessThan(2500);
});

test('every download button points at a PDF that exists and downloads with its file name', async ({
  page,
  request,
}) => {
  for (const path of ['/', '/id/', '/about/', '/id/about/']) {
    await page.goto(path);
    const links = page.locator('main a[data-download]');
    await expect(links).toHaveCount(2);
    for (const link of await links.all()) {
      await expect(link).toHaveAttribute('download', '');
      const href = await link.getAttribute('href');
      const response = await request.get(href ?? '');
      expect(response.status(), href ?? '').toBe(200);
      expect(response.headers()['content-type']).toContain('pdf');
    }
  }
});
