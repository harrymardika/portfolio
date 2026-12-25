/** The halftone picture locked to the screen behind "What I do" (docs/14-v2.2-motion-visuals.md, T21.3). */
import AxeBuilder from '@axe-core/playwright';
import { expect, setTheme, test } from './helpers';
import type { Page } from '@playwright/test';

const canvas = '[data-backdrop-canvas]';

async function open(page: Page, theme: 'light' | 'dark' = 'dark') {
  await setTheme(page, theme);
  await page.goto('/');
  // The map is fetched when the section comes near.
  await page.locator('#how').scrollIntoViewIfNeeded();
  await expect(page.locator('#how[data-backdrop]')).toHaveCount(1);
}

/** Scrolls so that the top of the section is `at` screen heights below the top of the screen. */
async function scrollZone(page: Page, at: number) {
  await page.evaluate(async (at) => {
    const zone = document.getElementById('how') as HTMLElement;
    window.scrollTo({
      top: zone.getBoundingClientRect().top + window.scrollY - at * window.innerHeight,
      behavior: 'instant',
    });
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
  }, at);
}

/** Painted pixels of the canvas inside and outside the box of the section. */
const painted = (page: Page) =>
  page.evaluate((selector) => {
    const element = document.querySelector<HTMLCanvasElement>(selector) as HTMLCanvasElement;
    const zone = (document.getElementById('how') as HTMLElement).getBoundingClientRect();
    const box = element.getBoundingClientRect();
    const ratio = element.width / box.width;
    const { data } = (element.getContext('2d') as CanvasRenderingContext2D).getImageData(
      0,
      0,
      element.width,
      element.height,
    );
    let inside = 0;
    let outside = 0;
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] === 0) continue;
      const pixel = (i - 3) / 4;
      const y = (Math.floor(pixel / element.width) + 0.5) / ratio;
      if (y >= zone.top && y <= zone.bottom) inside++;
      else outside++;
    }
    return { inside, outside, top: box.top, left: box.left };
  }, canvas);

for (const theme of ['dark', 'light'] as const) {
  test(`stays fixed and paints only inside the section (${theme})`, async ({ page }) => {
    await open(page, theme);
    await expect(page.locator('#how > span')).toBeHidden();
    // Above, at the top edge, inside, at the bottom edge, below.
    for (const at of [1.2, 0.5, 0, -0.7, -2]) {
      await scrollZone(page, at);
      await expect.poll(async () => (await painted(page)).outside).toBe(0);
      const state = await painted(page);
      expect([state.top, state.left]).toEqual([0, 0]);
      if (Math.abs(at) <= 0.5) expect(state.inside).toBeGreaterThan(0);
    }
  });
}

for (const theme of ['dark', 'light'] as const) {
  test(`the section over the picture passes axe (${theme})`, async ({ page }) => {
    await open(page, theme);
    await scrollZone(page, 0);
    const results = await new AxeBuilder({ page }).include('#how').withTags(['wcag2a', 'wcag2aa']).analyze();
    expect(results.violations.map((violation) => violation.id)).toEqual([]);
  });
}

test('repaints in the text color when the theme changes and after a resize', async ({ page }) => {
  await open(page);
  await scrollZone(page, 0);
  // Red channel of the painted pixels: light dots on the dark theme, dark dots on the light one.
  const red = () =>
    page.evaluate((selector) => {
      const element = document.querySelector<HTMLCanvasElement>(selector) as HTMLCanvasElement;
      const { data } = (element.getContext('2d') as CanvasRenderingContext2D).getImageData(
        0,
        0,
        element.width,
        element.height,
      );
      let sum = 0;
      let count = 0;
      for (let i = 0; i < data.length; i += 4)
        if ((data[i + 3] ?? 0) > 20) {
          sum += data[i] ?? 0;
          count++;
        }
      return count > 0 ? sum / count : -1;
    }, canvas);
  await expect.poll(red).toBeGreaterThan(180);
  await page.evaluate(() => (document.documentElement.dataset['theme'] = 'light'));
  await expect.poll(async () => (await red()) >= 0 && (await red()) < 80).toBe(true);

  await page.setViewportSize({ width: 700, height: 600 });
  await scrollZone(page, 0);
  await expect.poll(async () => (await painted(page)).inside).toBeGreaterThan(0);
  expect((await painted(page)).outside).toBe(0);
  await expect(page.locator(canvas)).toHaveJSProperty('clientWidth', 700);
});

test('keeps the still picture with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.locator('#how').scrollIntoViewIfNeeded();
  await expect(page.locator('#how > span')).toBeVisible();
  await expect(page.locator('#how[data-backdrop]')).toHaveCount(0);
  expect((await painted(page)).inside).toBe(0);
});
