import { type Page } from '@playwright/test';
import { expect, test } from './helpers';

const hero = 'section[aria-labelledby="hero-title"]';
const canvas = `${hero} [data-hero-field] canvas`;
const still = `${hero} .hero-still`;

/** Wait for the first canvas picture, as the loader does. */
async function gotoWithCanvas(page: Page, path = '/'): Promise<void> {
  await page.goto(path);
  await expect(page.locator(`${hero}[data-hero-state="canvas"]`)).toBeAttached({ timeout: 10_000 });
}

/** A cheap fingerprint of what the canvas currently shows. */
const snapshot = (page: Page): Promise<string> =>
  page.locator(canvas).evaluate((element: HTMLCanvasElement) => element.toDataURL());

/** Count requestAnimationFrame calls and `hero:ready` events from the first script on. */
async function instrument(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const counts = window as unknown as { rafCalls: number; heroReady: number };
    counts.rafCalls = 0;
    counts.heroReady = 0;
    const original = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (callback) => {
      counts.rafCalls += 1;
      return original(callback);
    };
    document.addEventListener('hero:ready', () => (counts.heroReady += 1));
  });
}

const count = (page: Page, key: 'rafCalls' | 'heroReady'): Promise<number> =>
  page.evaluate((name) => (window as unknown as Record<string, number>)[name] ?? 0, key);

test('the hero shows the role, the name as H1, and the tagline from profile.yaml', async ({ page }) => {
  await page.goto('/');
  const section = page.locator(hero);

  // D19: the owner's name is the H1, split over two lines; the role is the label above it.
  await expect(section.getByRole('heading', { level: 1 })).toHaveText('Harry Mardika');
  await expect(section.getByText('AI Product Manager')).toBeVisible();
  await expect(section.getByText(/^I turn real user problems/)).toBeVisible();
  // D42: the hero has no download buttons; they live in the top panel and the contact section.
  await expect(section.locator('a[data-download]')).toHaveCount(0);
});

test('the hero is translated on /id/', async ({ page }) => {
  await page.goto('/id/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Harry Mardika');
  await expect(page.locator(hero).getByText('AI Product Manager')).toBeVisible();
  await expect(page.locator(hero).getByText(/^Saya mengubah masalah nyata/)).toBeVisible();
});

test('the name is at most three lines and fits the screen', async ({ page }) => {
  await page.goto('/');
  const heading = page.getByRole('heading', { level: 1 });
  const lines = await heading.evaluate(
    (element) => element.getBoundingClientRect().height / parseFloat(getComputedStyle(element).lineHeight),
  );
  expect(lines).toBeLessThanOrEqual(3.1);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test('one decorative canvas draws the halftone and announces hero:ready once', async ({ page }) => {
  await instrument(page);
  await gotoWithCanvas(page);

  await expect(page.locator(canvas)).toHaveCount(1);
  await expect(page.locator(canvas)).toHaveAttribute('aria-hidden', 'true');
  await expect(page.locator(canvas)).toHaveCSS('pointer-events', 'none');
  await expect(page.locator(still)).toBeHidden();
  expect(await count(page, 'heroReady')).toBe(1);
  const painted = await page.locator(canvas).evaluate((element: HTMLCanvasElement) => {
    const data = element.getContext('2d')?.getImageData(0, 0, element.width, element.height).data ?? [];
    let dots = 0;
    for (let i = 3; i < data.length; i += 4) if ((data[i] ?? 0) > 0) dots += 1;
    return dots;
  });
  expect(painted).toBeGreaterThan(1000);
});

test('the pictures change by themselves, and the pause button stops them', async ({ page }) => {
  test.setTimeout(60_000);
  await gotoWithCanvas(page);

  const first = await snapshot(page);
  await expect.poll(() => snapshot(page), { timeout: 9000 }).not.toBe(first);

  const toggle = page.locator(`${hero} [data-hero-toggle]`);
  await expect(toggle).toHaveAccessibleName('Pause animation');
  await toggle.press('Enter');
  await expect(toggle).toHaveAccessibleName('Play animation');
  // Let a running transition finish, then nothing may change for longer than one cycle.
  await page.waitForTimeout(1500);
  const paused = await snapshot(page);
  await page.waitForTimeout(6500);
  expect(await snapshot(page)).toBe(paused);
});

test('the hero never blocks clicks, also with the pointer over it', async ({ page, isMobile }) => {
  await gotoWithCanvas(page);
  if (!isMobile) await page.mouse.move(600, 300);
  // This test does not set introLoader, so helpers.ts marks the loader as seen and nothing covers the page.
  await expect(page.locator('.loader')).toHaveCount(0);
  const hit = await page.locator(`${hero} [data-hero-toggle]`).evaluate((button) => {
    const box = button.getBoundingClientRect();
    return button.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2));
  });
  expect(hit).toBe(true);
});

test('reduced motion shows the still, without a canvas or an animation loop', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await instrument(page);
  await page.goto('/');
  await page.waitForLoadState('load');
  await expect(page.locator(`${still} img:visible`)).toHaveCount(1);
  await expect.poll(() => count(page, 'heroReady')).toBe(1);
  const before = await count(page, 'rafCalls');
  await page.waitForTimeout(1000);
  expect((await count(page, 'rafCalls')) - before).toBe(0);
  await expect(page.locator(canvas)).toHaveCount(0);
  await expect(page.locator(`${hero} [data-hero-toggle]`)).toBeHidden();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Harry Mardika');
});

test('the still follows the theme', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const source = () => page.locator(`${still} img:visible`).getAttribute('src');
  const dark = await source();
  await page.evaluate(() => (document.documentElement.dataset['theme'] = 'light'));
  await expect(page.locator(`${still} img:visible`)).toHaveCount(1);
  expect(await source()).not.toBe(dark);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the texts and the still are visible and no canvas is added', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator(hero).getByText('AI Product Manager')).toBeVisible();
    const image = page.locator(`${still} img:visible`);
    await expect(image).toHaveCount(1);
    await expect(image).toHaveAttribute('alt', '');
    await expect(image).toHaveAttribute('width', /\d+/);
    await expect(image).toHaveAttribute('height', /\d+/);
    await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
    await expect(page.locator(canvas)).toHaveCount(0);
    await expect(page.locator(`${hero} [data-hero-toggle]`)).toBeHidden();
  });
});

test.describe('first visit', () => {
  // The loader covers the page on a first visit; its share of LCP and CLS is part of what is measured.
  test.use({ introLoader: true });

  test('largest contentful paint stays under 2.5 s and nothing shifts', async ({ page }) => {
    await gotoWithCanvas(page);
    const { lcp, cls } = await page.evaluate(
      () =>
        new Promise<{ lcp: number; cls: number }>((resolve) => {
          let lcp = 0;
          let cls = 0;
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) lcp = entry.startTime;
          }).observe({ type: 'largest-contentful-paint', buffered: true });
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries() as (PerformanceEntry & { value: number })[])
              cls += entry.value;
          }).observe({ type: 'layout-shift', buffered: true });
          setTimeout(() => resolve({ lcp, cls }), 200);
        }),
    );
    expect(lcp).toBeGreaterThan(0);
    expect(lcp).toBeLessThan(2500);
    expect(cls).toBeLessThan(0.05);
  });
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
