import { expect, test } from './helpers';

import type { Page } from '@playwright/test';

import { UI } from '../../src/lib/i18n/ui';
import { PHONE_PATTERN } from '../../src/lib/security/contact';

test('the first Tab focuses the skip link, which moves focus to the main content', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'Keyboard navigation is a desktop concern');
  await page.goto('/');

  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await expect(skip).toBeFocused();
  await expect(skip).toBeVisible();

  await page.keyboard.press('Enter');
  await expect(page.locator('main#main')).toBeFocused();
});

test('every page has exactly one banner, main, and contentinfo landmark', async ({ page }) => {
  for (const path of ['/', '/id/']) {
    await page.goto(path);
    await expect(page.getByRole('banner')).toHaveCount(1);
    await expect(page.getByRole('main')).toHaveCount(1);
    await expect(page.getByRole('contentinfo')).toHaveCount(1);
  }
});

test('the info bar clock runs only with JavaScript and shows Jakarta time', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-clock-time]').first()).toHaveText(/^\d{2} : \d{2} : \d{2}$/);
});

test.describe('info bar clock without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('stays hidden', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('[data-clock]').first()).toBeHidden();
    await expect(page.locator('[data-clock]').last()).toBeHidden();
    // The bar itself is then a plain row of the footer.
    await expect(page.locator('[data-bar-part="place"]')).toHaveCSS('position', 'absolute');
  });
});

test('the footer links to every social profile from profile.yaml', async ({ page }) => {
  await page.goto('/');
  const footer = page.getByRole('contentinfo');

  await expect(footer.getByRole('link', { name: /^LinkedIn/ })).toHaveAttribute(
    'href',
    'https://www.linkedin.com/in/harry-mardika/',
  );
  await expect(footer.getByRole('link', { name: /^Instagram/ })).toHaveAttribute(
    'href',
    'https://www.instagram.com/harry.mrdk/',
  );
  await expect(footer.getByRole('link', { name: /^Medium/ })).toHaveAttribute(
    'href',
    'https://medium.com/@harrymardika',
  );
  await expect(footer.getByRole('link', { name: /^GitHub/ })).toHaveAttribute(
    'href',
    'https://github.com/harrymardika',
  );
  await expect(footer.getByRole('link', { name: /^Google Scholar/ })).toHaveAttribute(
    'href',
    'https://scholar.google.com/citations?user=RFzU_ZUAAAAJ',
  );
  await expect(footer.getByRole('link', { name: /^ResearchGate/ })).toHaveAttribute(
    'href',
    'https://www.researchgate.net/profile/Harry-Mardika',
  );
  await expect(footer.getByRole('link', { name: /^Email/ })).toHaveAttribute('href', /^mailto:/);
});

test('the skip link and footer are translated on Indonesian pages', async ({ page }) => {
  await page.goto('/id/');
  await expect(page.getByRole('link', { name: 'Lewati ke konten' })).toHaveCount(1);
  await expect(page.getByRole('navigation', { name: 'Temukan saya di' })).toHaveCount(1);
});

test('no page shows a phone number', async ({ page }) => {
  for (const path of ['/', '/id/', '/cv/', '/id/cv/']) {
    await page.goto(path);
    // Icon path data ("…2.48-1-3.5.28-1.15…") is not text; every other part of the HTML is checked.
    expect((await page.content()).replace(/<svg[\s\S]*?<\/svg>/g, '')).not.toMatch(PHONE_PATTERN);
  }
});

test('no page scrolls sideways on a small phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  for (const path of [
    '/',
    '/id/',
    '/about/',
    '/projects/',
    '/projects/decklify/',
    '/stats/',
    '/id/stats/',
    '/cv/',
    '/id/cv/',
  ]) {
    await page.goto(path);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
});

test.describe('pill and side panel', () => {
  test.beforeEach(({ isMobile }) => {
    test.skip(isMobile, 'The panel is hidden on phones; its items are in the menu');
  });

  test('the portrait card closes on scroll and the pill follows the section', async ({ page }) => {
    await page.goto('/');
    const card = page.locator('[data-panel-portrait-card]');
    await expect(card).toHaveAttribute('open', '');
    await page.locator('#work').evaluate((element) => element.scrollIntoView({ behavior: 'instant' }));
    await expect(card).not.toHaveAttribute('open', '');
    await expect(page.locator('[data-site-pill] [data-nav-label-text]')).toHaveText('Things I shipped');
  });

  test('a card the visitor opened stays open while scrolling', async ({ page }) => {
    await page.goto('/');
    const card = page.locator('[data-panel-portrait-card]');
    const summary = card.locator('summary');
    await summary.click();
    await summary.click();
    await expect(card).toHaveAttribute('open', '');
    await page.locator('#work').evaluate((element) => element.scrollIntoView({ behavior: 'instant' }));
    await expect(page.locator('[data-panel-progress]')).not.toHaveCSS(
      'transform',
      'matrix(0, 0, 0, 1, 0, 0)',
    );
    await expect(card).toHaveAttribute('open', '');
  });

  test('the cards fold away from the first screen and open on hover and keyboard focus', async ({ page }) => {
    const panel = page.locator('[data-site-panel]');
    const contact = panel.getByRole('link', { name: 'Get in touch' });
    const height = async () => (await panel.boundingBox())?.height ?? 0;
    const scrollTo = (top: number) =>
      page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), top);

    for (const path of ['/about/', '/']) {
      await page.goto(path);
      await expect.poll(height, path).toBeGreaterThan(200);
    }
    // A mouse click inside the panel must not keep it open.
    await panel.locator('summary').click();
    await page.mouse.move(400, 500);
    await scrollTo(1200);
    await expect.poll(height).toBeLessThan(60);

    for (const path of ['/projects/', '/messages/', '/cv/']) {
      await page.goto(path);
      for (const top of [0, 300, 700]) {
        await scrollTo(top);
        await expect.poll(height, `${path} at ${top}`).toBeLessThan(60);
      }
    }
    await contact.hover();
    await expect.poll(height).toBeGreaterThan(200);
    await page.mouse.move(400, 500);
    await expect.poll(height).toBeLessThan(60);
    // Shift+Tab from the page reaches the last card, which opens the panel.
    await page.locator('main a[href]').first().focus();
    await page.keyboard.press('Shift+Tab');
    await expect(panel.locator(':scope > :last-child')).toBeFocused();
    await expect.poll(height).toBeGreaterThan(200);
  });
});

test('the page behind the open menu does not scroll', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Mouse wheel');
  await page.goto('/about/');
  await page.getByRole('button', { name: 'Menu' }).click();
  await page.mouse.move(100, 600);
  await page.mouse.wheel(0, 600);
  await page.waitForTimeout(400);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

/** The part of the info bar with the location and the clock. */
const BAR = '[data-bar-part="place"]';
const jumpTo = (page: Page, top: number): Promise<void> =>
  page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), top);

test('the bar under the hero never covers the name or tagline', async ({ page, isMobile }) => {
  if (!isMobile) await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const heading = await page.getByRole('heading', { level: 1 }).boundingBox();
  await expect(page.locator(BAR)).toBeVisible();
  const bar = await page.locator(BAR).boundingBox();
  expect(heading && bar && heading.y + heading.height <= bar.y).toBe(true);
});

test('the info bar leaves while the page is read and is back in the same place at its end', async ({
  page,
}) => {
  for (const path of ['/', '/id/about/']) {
    await page.goto(path);
    const bar = page.locator(BAR);
    await expect(bar).toBeVisible();
    const first = await bar.boundingBox();
    await jumpTo(page, 600);
    await expect(bar).toBeHidden();
    // It never moved with the page.
    expect((await bar.boundingBox())?.y).toBe(first?.y);
    await jumpTo(page, 1e6);
    await expect(bar).toBeVisible();
    expect((await bar.boundingBox())?.y).toBe(first?.y);
    await jumpTo(page, 0);
    await expect(bar).toBeVisible();
  }
});

test('the info bar shows only at the end of a page without a full first screen', async ({ page }) => {
  await page.goto('/projects/');
  await expect(page.locator('[data-info-bar]')).toHaveAttribute('data-bar', 'hidden');
  await jumpTo(page, 1e6);
  await expect(page.locator(BAR)).toBeVisible();
});

test('the info bar stays away from a first screen that is taller than the window', async ({ page }) => {
  await page.setViewportSize({ width: 740, height: 360 });
  await page.goto('/');
  await expect(page.locator('[data-clock-time]')).toHaveText(/\d{2} : \d{2}/);
  await expect(page.locator(BAR)).toBeHidden();
});

test('the footer links are reached with Tab, and the bar shows with focus in it', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'On phones the links are a plain row of the footer');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await jumpTo(page, 600);
  const links = page.locator('[data-bar-part="links"]');
  await expect(links).toBeHidden();
  await page.getByRole('contentinfo').getByRole('link', { name: 'Leave a message' }).focus();
  await expect(links).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(links.getByRole('link').first()).toBeFocused();
});

test('a link clicked with the mouse does not keep the info bar on the screen', async ({ page, isMobile }) => {
  test.skip(isMobile, 'On phones the links are a plain row of the footer');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const email = page.locator('[data-bar-part="links"] [data-outbound="email"]');
  await email.evaluate((link) => link.addEventListener('click', (event) => event.preventDefault()));
  await email.click();
  await expect(email).toBeFocused();
  await jumpTo(page, 1500);
  await expect(page.locator(BAR)).toBeHidden();
});

test('the social links in the info bar stay clear of the clock and the chat button', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'On phones the links are a plain row of the footer');
  // The narrowest screen with the links in the bar, with the chat button taking its room on the right.
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.route('**/api/ask/health', (route) => route.fulfill({ json: { ok: true, enabled: true } }));
  for (const locale of ['en', 'id'] as const) {
    await page.goto(locale === 'en' ? '/' : '/id/');
    await jumpTo(page, 1e6);
    const ask = page.getByRole('button', { name: UI[locale]['ask.open'] });
    await expect(ask).toBeVisible();
    const links = page.locator('[data-bar-part="links"]');
    await expect(links).toBeVisible();
    const clock = await page.locator('[data-clock]').boundingBox();
    const first = await links.getByRole('link').first().boundingBox();
    const toggle = await links.getByRole('link').last().boundingBox();
    const chat = await ask.boundingBox();
    expect(clock && first && clock.x + clock.width + 24 <= first.x).toBe(true);
    expect(toggle && chat && toggle.x + toggle.width + 16 <= chat.x).toBe(true);
  }
});

test('with reduced motion the info bar is a plain row of the footer', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const bar = page.locator(BAR);
  await expect(bar).toHaveCSS('position', 'absolute');
  await expect(bar).not.toBeInViewport();
  await jumpTo(page, 1e6);
  // Less than 1: the page height is a fraction of a pixel more than the last scroll position.
  await expect(bar).toBeInViewport({ ratio: 0.98 });
});

test('the side panel is a stack of cards with leaving a message last', async ({ page, isMobile }) => {
  test.skip(isMobile, 'The panel is hidden on phones; its items are in the menu');
  await page.goto('/');
  const panel = page.locator('[data-site-panel]');
  await expect(panel.locator(':scope > :last-child')).toHaveAttribute('href', '/messages/');
  await expect(panel.getByRole('link', { name: 'Leave a message' })).toBeVisible();
  await expect(panel.getByText('Downloads')).toHaveCount(0);
});

test('the CV and Portfolio cards show a page-1 preview on hover and keyboard focus', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'The panel is hidden on phones; its items are in the menu');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const panel = page.locator('[data-site-panel]');
  const height = async () => (await panel.boundingBox())?.height ?? 0;

  await page.mouse.move(400, 500);
  for (const kind of ['cv', 'portfolio'] as const) {
    const card = panel.locator(`[data-download="${kind}"]`);
    const preview = card.locator('img');
    await expect(preview, `${kind} at rest`).toBeHidden();
    const rest = await height();

    await card.hover();
    await expect(preview, `${kind} on hover`).toBeVisible();
    expect(await height(), `${kind} stack while hovered`).toBe(rest);

    await page.mouse.move(400, 500);
    await expect(preview, `${kind} after hover`).toBeHidden();

    await card.focus();
    await expect(preview, `${kind} on focus`).toBeVisible();
    expect(await height(), `${kind} stack while focused`).toBe(rest);
  }
});

test('the preview of each card stays inside the viewport at 1440x900 and 1024x700', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'The panel is hidden on phones');
  for (const [width, height] of [
    [1440, 900],
    [1024, 700],
  ] as const) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    for (const kind of ['cv', 'portfolio'] as const) {
      const card = page.locator(`[data-site-panel] [data-download="${kind}"]`);
      await card.hover();
      const box = await card.locator('img').boundingBox();
      expect(box, `${kind} at ${width}x${height}`).not.toBeNull();
      expect(box?.x ?? -1, `${kind} left at ${width}x${height}`).toBeGreaterThanOrEqual(0);
      expect(box?.y ?? -1, `${kind} top at ${width}x${height}`).toBeGreaterThanOrEqual(0);
      expect((box?.x ?? 0) + (box?.width ?? 0), `${kind} right`).toBeLessThanOrEqual(width);
      expect((box?.y ?? 0) + (box?.height ?? 0), `${kind} bottom`).toBeLessThanOrEqual(height);
    }
  }
});

test('the previews are not cut off when the stack is folded', async ({ page, isMobile }) => {
  test.skip(isMobile, 'The panel is hidden on phones');
  for (const [width, height] of [
    [1440, 900],
    [1024, 700],
  ] as const) {
    await page.setViewportSize({ width, height });
    await page.goto('/about/');
    for (const kind of ['cv', 'portfolio'] as const) {
      const card = page.locator(`[data-site-panel] [data-download="${kind}"]`);
      await card.focus();
      await page.keyboard.press('Shift+Tab');
      await page.keyboard.press('Tab');
      await expect(card.locator('img'), kind).toBeVisible();
      const box = await card.locator('img').boundingBox();
      expect(box?.y ?? -1, `${kind} top at ${width}x${height}`).toBeGreaterThanOrEqual(0);
      expect((box?.y ?? 0) + (box?.height ?? 0), `${kind} bottom`).toBeLessThanOrEqual(height);
    }
  }
});

test('each preview is opaque and has the shape of its PDF page', async ({ page, isMobile }) => {
  test.skip(isMobile, 'The panel is hidden on phones');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  for (const kind of ['cv', 'portfolio'] as const) {
    const card = page.locator(`[data-site-panel] [data-download="${kind}"]`);
    await card.hover();
    await expect(card, kind).toHaveCSS('opacity', '1');
    const img = card.locator('img');
    await expect
      .poll(() => img.evaluate((el: HTMLImageElement) => el.naturalWidth), { message: kind })
      .toBeGreaterThan(0);
    const ratios = await img.evaluate((el: HTMLImageElement) => ({
      box: el.clientWidth / el.clientHeight,
      page: el.naturalWidth / el.naturalHeight,
    }));
    expect(Math.abs(ratios.box - ratios.page), kind).toBeLessThan(0.03);
  }
});

test('the preview images are lazy, have empty alt text, and show the PDF they stand for', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'The panel is hidden on phones');
  await page.goto('/');
  for (const kind of ['cv', 'portfolio'] as const) {
    const card = page.locator(`[data-site-panel] [data-download="${kind}"]`);
    const href = (await card.getAttribute('href')) ?? '';
    expect(href, kind).toMatch(/\.pdf$/);
    await expect(card, kind).toHaveAttribute('download', '');
    const img = card.locator('img');
    await expect(img, kind).toHaveAttribute('alt', '');
    await expect(img, kind).toHaveAttribute('loading', 'lazy');
    await expect(img, kind).toHaveAttribute(
      'src',
      href.replace('/downloads/', '/downloads/previews/').replace(/\.pdf$/, '.webp'),
    );
  }
});

test('the previews stay hidden while the panel is folded and show once it opens', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'The panel is hidden on phones');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const panel = page.locator('[data-site-panel]');
  await page.evaluate(() => window.scrollTo({ top: 1200, behavior: 'instant' }));
  await page.mouse.move(400, 500);
  await expect.poll(async () => (await panel.boundingBox())?.height ?? 0).toBeLessThan(60);
  for (const kind of ['cv', 'portfolio'] as const) {
    await expect(panel.locator(`[data-download="${kind}"] img`), kind).toBeHidden();
  }

  await panel.getByRole('link', { name: 'Get in touch' }).hover();
  await expect.poll(async () => (await panel.boundingBox())?.height ?? 0).toBeGreaterThan(200);
  await panel.locator('[data-download="cv"]').hover();
  await expect(panel.locator('[data-download="cv"] img')).toBeVisible();
});

test('the pill and side panel do not cover the name or tagline on small desktops', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'The panel is hidden on phones');
  for (const [width, height] of [
    [1024, 700],
    [1440, 900],
  ] as const) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    const hero = page.locator('main > section').first();
    for (const text of [hero.getByRole('heading', { level: 1 }), hero.locator('p').last()]) {
      const box = await text.boundingBox();
      for (const fixed of ['[data-site-pill]', '[data-site-panel]']) {
        const other = await page.locator(fixed).boundingBox();
        const overlaps =
          box !== null &&
          other !== null &&
          box.x < other.x + other.width &&
          other.x < box.x + box.width &&
          box.y < other.y + other.height &&
          other.y < box.y + box.height;
        expect(overlaps, `${fixed} at ${width}x${height}`).toBe(false);
      }
    }
  }
});

test('the bar under the hero stays one row, so it never covers the tagline', async ({ page, isMobile }) => {
  test.skip(isMobile, 'sets its own widths');
  for (const width of [768, 1024, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await expect(page.locator(BAR)).toBeVisible();
    const bar = await page.locator(BAR).boundingBox();
    const tagline = await page.locator('[data-hero] p').last().boundingBox();
    expect(bar?.height).toBeLessThanOrEqual(70);
    expect((tagline?.y ?? 0) + (tagline?.height ?? 0)).toBeLessThanOrEqual(bar?.y ?? 0);
  }
});

test('every icon link in the head points at an existing image', async ({ page, request }) => {
  await page.goto('/');
  const icons = page.locator('head link[rel="icon"], head link[rel="apple-touch-icon"]');
  await expect(icons).toHaveCount(3);
  for (const href of await icons.evaluateAll((links) =>
    links.map((link) => link.getAttribute('href') ?? ''),
  )) {
    const response = await request.get(href);
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('image/');
  }
});
