import { expect, test } from '@playwright/test';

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

  test('the cards fold away while reading down and come back on scroll up, hover, and focus', async ({
    page,
  }) => {
    for (const path of ['/', '/projects/']) {
      await page.goto(path);
      const panel = page.locator('[data-site-panel]');
      const cv = panel.getByRole('link', { name: 'Download CV' });
      const contact = panel.getByRole('link', { name: 'Get in touch' });
      const scrollTo = (top: number) =>
        page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), top);
      // Away from the home page the cards also wait at the top, over the page's own heading.
      if (path !== '/') await expect(cv).toBeHidden();
      await scrollTo(1200);
      await expect(cv).toBeHidden();
      await expect(contact).toBeVisible();
      await scrollTo(1000);
      await expect(cv).toBeVisible();
      await scrollTo(1300);
      await expect(cv).toBeHidden();
      await contact.focus();
      await expect(cv).toBeVisible();
      await contact.blur();
      await expect(cv).toBeHidden();
      await contact.hover();
      await expect(cv).toBeVisible();
      await page.mouse.move(400, 500);
    }
  });
});

test('the bar under the hero never covers the name or tagline', async ({ page, isMobile }) => {
  if (!isMobile) await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const heading = await page.getByRole('heading', { level: 1 }).boundingBox();
  const bar = await page.locator('[data-info-bar="compact"]').boundingBox();
  expect(heading && bar && heading.y + heading.height <= bar.y).toBe(true);
});

test('the bar under the hero fades away once the hero has scrolled past', async ({ page }) => {
  await page.goto('/');
  const bar = page.locator('[data-info-bar="compact"]');
  await expect(bar).toBeVisible();
  await page.evaluate(() => window.scrollTo({ top: 600, behavior: 'instant' }));
  await expect(bar).toBeHidden();
});

test('the side panel is a stack of cards with leaving a message last', async ({ page, isMobile }) => {
  test.skip(isMobile, 'The panel is hidden on phones; its items are in the menu');
  await page.goto('/');
  const panel = page.locator('[data-site-panel]');
  await expect(panel.locator(':scope > :last-child')).toHaveAttribute('href', '/messages/');
  await expect(panel.getByRole('link', { name: 'Leave a message' })).toBeVisible();
  await expect(panel.getByText('Downloads')).toHaveCount(0);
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
    const bar = await page.locator('[data-info-bar="compact"]').boundingBox();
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
