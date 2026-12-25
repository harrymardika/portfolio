import { type Page } from '@playwright/test';
import { LOADER_MAX_MS } from '../../src/lib/loader/config';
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

/** Drawn pixels per quarter of the canvas, and the lowest drawn pixel as a share of its height. */
const dots = (page: Page): Promise<{ quarters: number[]; lowest: number }> =>
  page.locator(canvas).evaluate((element: HTMLCanvasElement) => {
    const { width, height } = element;
    const data = element.getContext('2d')?.getImageData(0, 0, width, height).data ?? [];
    const quarters = [0, 0, 0, 0];
    let lowest = 0;
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        if (!data[(y * width + x) * 4 + 3]) continue;
        const quarter = (y < height / 2 ? 0 : 2) + (x < width / 2 ? 0 : 1);
        quarters[quarter] = (quarters[quarter] ?? 0) + 1;
        lowest = y / height;
      }
    }
    return { quarters, lowest };
  });

/** Alpha of the left part of the top fifth: on phones the faded patch around the pause button moves in the rest. */
const topStrip = (page: Page): Promise<number[]> =>
  page.locator(canvas).evaluate((element: HTMLCanvasElement) => {
    const [width, height] = [Math.floor(element.width * 0.4), Math.floor(element.height / 5)];
    const data = element.getContext('2d')?.getImageData(0, 0, width, height).data ?? [];
    return Array.from(data).filter((_, index) => index % 4 === 3);
  });

const scrollByHero = (page: Page, share: number): Promise<void> =>
  page.locator(hero).evaluate((element, part) => {
    window.scrollTo({ top: element.getBoundingClientRect().height * part, behavior: 'instant' });
  }, share);

test('the dots fill the first screen and dissolve from below while scrolling', async ({ page }) => {
  await gotoWithCanvas(page);
  // The picture moves by itself; stand still, so only the scroll changes it.
  await page.locator(`${hero} [data-hero-toggle]`).press('Enter');
  await page.waitForTimeout(300);

  const rest = await dots(page);
  for (const quarter of rest.quarters) expect(quarter).toBeGreaterThan(500);
  const top = await topStrip(page);

  // The top of the picture is not redrawn differently by a small scroll step.
  await scrollByHero(page, 0.1);
  await expect.poll(async () => (await dots(page)).quarters[2]).toBeLessThan(rest.quarters[2] ?? 0);
  // The browser smooths dot edges a little differently (up to 7 of 255) when the lower dots change.
  const after = await topStrip(page);
  expect(top.length).toBeGreaterThan(0);
  expect(top.filter((alpha, i) => Math.abs(alpha - (after[i] ?? 0)) > 12)).toEqual([]);

  await scrollByHero(page, 0.5);
  await expect.poll(async () => (await dots(page)).lowest).toBeLessThan(0.9);
});

test('the dots below the hero are dim, so the text that follows stays readable', async ({ page }) => {
  for (const path of ['/', '/about/']) {
    await page.goto(path);
    await expect(page.locator('[data-hero]')).toHaveAttribute('data-hero-state', 'canvas', {
      timeout: 10_000,
    });
    for (const top of [60, 120, 150, 200, 250]) {
      await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), top);
      await page.waitForTimeout(150);
      const strongest = await page
        .locator('[data-hero-field] canvas')
        .evaluate((element: HTMLCanvasElement) => {
          const edge = document.querySelector('[data-hero]')?.getBoundingClientRect().bottom ?? 0;
          const y = Math.ceil((edge * element.height) / element.getBoundingClientRect().height);
          const data =
            element.getContext('2d')?.getImageData(0, y, element.width, element.height - y).data ?? [];
          let max = 0;
          for (let i = 3; i < data.length; i += 4) max = Math.max(max, data[i] ?? 0);
          return max / 255;
        });
      // QUIET_ALPHA is 0.12.
      expect(strongest, `${path} at ${top}`).toBeLessThanOrEqual(0.14);
    }
  }
});

test('when the picture cannot load, the still shows and nothing moves without a pause button', async ({
  page,
}) => {
  await page.route('**/*.map*.png', (route) => route.abort());
  await page.goto('/');
  await expect(page.locator(hero)).toHaveAttribute('data-hero-state', 'static', { timeout: 10_000 });
  await expect(page.locator('[data-hero-toggle]')).toBeHidden();
  await expect(page.locator('.marquee-track')).toHaveCSS('animation-play-state', 'paused');
});

test('the picture stays put on the screen and is gone after a jump down the page', async ({ page }) => {
  await gotoWithCanvas(page);
  await scrollByHero(page, 0.3);
  expect((await page.locator(canvas).boundingBox())?.y).toBe(0);

  await scrollByHero(page, 0);
  await expect.poll(async () => (await dots(page)).quarters[0]).toBeGreaterThan(500);
  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
  await expect.poll(async () => (await dots(page)).quarters).toEqual([0, 0, 0, 0]);
});

test('the picture moves by itself, and the pause button stops it', async ({ page }) => {
  test.setTimeout(60_000);
  await gotoWithCanvas(page);

  const first = await snapshot(page);
  await expect.poll(() => snapshot(page), { timeout: 2000 }).not.toBe(first);

  const toggle = page.locator(`${hero} [data-hero-toggle]`);
  await expect(toggle).toHaveAccessibleName('Pause animation');
  const marquee = page.locator('.marquee-track');
  await expect(marquee).toHaveCSS('animation-play-state', 'running');
  await toggle.press('Enter');
  await expect(toggle).toHaveAccessibleName('Play animation');
  // The marquee has no button of its own.
  await expect(marquee).toHaveCSS('animation-play-state', 'paused');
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

  test('the hero is ready while the loader still covers it, and the name then comes in', async ({ page }) => {
    await page.addInitScript(() => {
      const seen = window as unknown as { coveredWhenReady: boolean };
      new MutationObserver((_, observer) => {
        if (!document.querySelector('[data-hero][data-loader-ready]')) return;
        seen.coveredWhenReady = document.documentElement.hasAttribute('data-loader');
        observer.disconnect();
      }).observe(document, { subtree: true, attributeFilter: ['data-loader-ready'] });
      document.addEventListener('loader:done', () => {
        // After the listeners of the page, which start the animation.
        setTimeout(() => {
          (window as unknown as { nameAnimations: number }).nameAnimations = [
            ...document.querySelectorAll('#hero-title > span'),
          ].flatMap((line) => line.getAnimations()).length;
        }, 0);
      });
    });
    await page.goto('/');
    await expect
      .poll(() => page.evaluate(() => (window as unknown as { nameAnimations?: number }).nameAnimations), {
        timeout: LOADER_MAX_MS + 3000,
      })
      .toBe(2);
    expect(
      await page.evaluate(() => (window as unknown as { coveredWhenReady: boolean }).coveredWhenReady),
    ).toBe(true);
  });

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

for (const path of ['/', '/id/']) {
  for (const width of [390, 768, 1440]) {
    test(`the intro statement starts flush with its column at ${width}px on ${path}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      const statement = page.locator('#about > p');
      await expect(statement).toBeVisible();
      await expect(statement).toHaveCSS('text-indent', '0px');
      // The first character sits on the left edge of the column, also once the lines are split.
      await expect
        .poll(() =>
          statement.evaluate((element) => {
            const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
            const range = document.createRange();
            for (let node = walker.nextNode(); node; node = walker.nextNode()) {
              range.setStart(node, 0);
              range.setEnd(node, 1);
              const box = range.getBoundingClientRect();
              // Skips the screen-reader copy that exists while the line reveal runs.
              if (box.width > 0 && !node.parentElement?.closest('[data-reveal-original]'))
                return Math.abs(Math.round(box.left - element.getBoundingClientRect().left));
            }
            return -1;
          }),
        )
        .toBeLessThanOrEqual(1);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
}

test('the info bar never covers the hero text on short screens', async ({ page }) => {
  for (const path of ['/', '/id/']) {
    for (const [width, height] of [
      [360, 640],
      [390, 664],
      [1024, 600],
      [1366, 625],
    ] as const) {
      await page.setViewportSize({ width, height });
      await page.goto(path);
      await expect(page.locator('[data-bar-part="place"]')).toBeVisible();
      const bar = await page.locator('[data-bar-part="place"]').boundingBox();
      for (const text of [page.locator('#hero-title'), page.locator('[data-hero] p[data-hero-quiet]')]) {
        const box = await text.boundingBox();
        expect((box?.y ?? 0) + (box?.height ?? 0), `${path} at ${width}x${height}`).toBeLessThanOrEqual(
          bar?.y ?? 0,
        );
      }
    }
  }
});

// The panel's cards stand open on the first screen. Ask Harry (48px with its gap) joins them only when the
// assistant service is up, which it is not here, so leave room for it.
test('the panel leaves the hero tagline free on short desktop screens', async ({ page, isMobile }) => {
  test.skip(isMobile, 'The panel is hidden on phones');
  for (const path of ['/', '/id/']) {
    for (const [width, height] of [
      [1024, 700],
      [1280, 720],
      [1366, 625],
      [1366, 768],
      [1440, 900],
    ] as const) {
      await page.setViewportSize({ width, height });
      await page.goto(path);
      const panel = await page.locator('[data-site-panel]').boundingBox();
      const tagline = await page.locator('[data-hero] p[data-hero-quiet]').boundingBox();
      expect(
        (panel?.y ?? 0) + (panel?.height ?? 0) + 48,
        `${path} at ${width}x${height}`,
      ).toBeLessThanOrEqual(tagline?.y ?? 0);
    }
  }
});
