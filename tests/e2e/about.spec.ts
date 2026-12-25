import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import AxeBuilder from '@axe-core/playwright';

import { splitExperience } from '../../src/lib/content/experience';
import { compareRangesDesc } from '../../src/lib/content/ordering';
import type { Experience } from '../../src/lib/content/schemas';
import { parseYamlList, parseYamlSingleton } from '../../src/lib/content/yaml';
import { expect, test, setTheme } from './helpers';

/** The newest professional role in content/, so adding a job does not break the test. */
function newestProfessionalRole(): string {
  const items = parseYamlList(
    readFileSync(join(import.meta.dirname, '..', '..', 'content', 'experience.yaml'), 'utf8'),
    'items',
  ) as unknown as Experience[];
  const [newest] = splitExperience(items.filter((item) => item.show_on_web !== false)).professional.sort(
    compareRangesDesc,
  );
  if (!newest) throw new Error('content/experience.yaml has no professional role');
  return newest.role.en;
}

test('the About page lists every section in order', async ({ page }) => {
  await page.goto('/about/');
  await expect(page.getByRole('heading', { level: 1, name: 'About me' })).toBeVisible();
  const sections = await page.locator('main h2').allTextContents();
  expect(sections).toEqual([
    'Experience',
    'Leadership & teaching',
    'Education',
    'Publications',
    'Training',
    'Awards',
    'Certifications',
    'Skills',
  ]);
});

test('experience is newest first and ongoing roles say Present', async ({ page }) => {
  await page.goto('/about/');
  const first = page.locator('#experience li').first();
  await expect(first.getByRole('heading', { level: 3 })).toHaveText(newestProfessionalRole());
  await expect(first).toContainText('Present');
});

test('phrases marked **bold** in content render as bold text, without asterisks', async ({ page }) => {
  // The scramble effect shows random signs, sometimes two asterisks in a row.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const path of ['/about/', '/id/about/']) {
    await page.goto(path);
    expect(await page.locator('main li strong').count()).toBeGreaterThan(5);
    await expect(page.locator('main header p strong').first()).toBeVisible();
    expect(await page.locator('main').innerText()).not.toContain('**');
  }
});

test('expired certifications are hidden and active ones shown', async ({ page }) => {
  await page.goto('/about/');
  const certs = page.locator('#certifications');
  // BNSP is valid until 2029-07; Alibaba (2026-11) and Azure AI (2026-07) have expired and must stay hidden.
  await expect(certs).toContainText('Associate Data Scientist');
  await expect(certs).not.toContainText('Alibaba Cloud Certified Associate');
  await expect(certs).not.toContainText('Azure AI Engineer');
});

test('Indonesian page shows translated headings, highlights, and skills', async ({ page }) => {
  await page.goto('/id/about/');
  await expect(page.getByRole('heading', { level: 1, name: 'Tentang saya' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: 'Pengalaman' })).toBeVisible();
  await expect(page.locator('#experience')).toContainText('Mendirikan Decklify');
  await expect(page.locator('#experience')).toContainText('Sekarang');
  await expect(page.locator('#skills')).toContainText('Inggris (B2)');
  // Every highlight is translated now; untranslated ones would be marked lang="en" (see TimelineItem).
  await expect(page.locator('#experience li[lang="en"]')).toHaveCount(0);
});

test('the header links to About', async ({ page }) => {
  await page.goto('/');
  // The pages are in the pill's menu popover at every width (T18.2).
  await page.getByRole('button', { name: 'Menu' }).click();
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'About' }).click();
  await expect(page).toHaveURL(/\/about\/$/);
});

/** The portrait's name for screen readers is the owner's name, read from content/. */
const ownerName = String(
  parseYamlSingleton(
    readFileSync(join(import.meta.dirname, '..', '..', 'content', 'profile.yaml'), 'utf8'),
    'profile',
  ).profile?.name,
);

test('the first screen has one portrait, named after the owner, and it loads', async ({ page }) => {
  await page.goto('/about/');
  const portrait = page.locator('main header').getByRole('img');
  await expect(portrait).toHaveCount(1);
  await expect(portrait).toHaveAccessibleName(ownerName);
  await expect.poll(() => portrait.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
});

test('the fixed panel covers neither the header text nor the portrait', async ({ page, isMobile }) => {
  test.skip(isMobile, 'The panel is desktop only.');
  for (const [width, height] of [
    [1024, 700],
    [1024, 768],
    [1440, 768],
    [1440, 900],
  ] as const) {
    await page.setViewportSize({ width, height });
    await page.goto('/about/');
    const panel = await page.locator('[data-site-panel]').boundingBox();
    if (!panel) throw new Error('the panel is not shown');
    // The photo is clipped by its wrapper, so the wrapper is what the visitor sees.
    for (const part of await page.locator('main header :is(h1, p, [data-media])').all()) {
      const box = await part.boundingBox();
      if (!box) throw new Error('header content is not shown');
      const overlaps =
        box.x < panel.x + panel.width &&
        box.x + box.width > panel.x &&
        box.y < panel.y + panel.height &&
        box.y + box.height > panel.y;
      expect(overlaps, `${width}x${height}`).toBe(false);
    }
  }
});

test('the portrait is shown at once without JavaScript and with reduced motion', async ({
  browser,
  page,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const noScript = await context.newPage();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const view of [noScript, page]) {
    await view.goto('/about/');
    const portrait = view.locator('main header').getByRole('img');
    // No fade at all: a transition would leave the photo invisible for a moment.
    // 0s without scripts; the site's reduced-motion rule leaves 0.01ms (1e-05s).
    await expect(portrait).toHaveCSS('transition-duration', /^(0s|1e-05s)$/);
    await expect(portrait).toHaveCSS('opacity', '1');
  }
  await context.close();
});

for (const path of ['/about/', '/id/about/']) {
  for (const colorScheme of ['light', 'dark'] as const) {
    test(`${path} has no serious accessibility violations (${colorScheme})`, async ({ page }) => {
      await setTheme(page, colorScheme);
      await page.goto(path);
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag22aa']).analyze();
      const serious = results.violations
        .filter((v) => v.impact === 'serious' || v.impact === 'critical')
        .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
      expect(serious).toEqual([]);
    });
  }
}
