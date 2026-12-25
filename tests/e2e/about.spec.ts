import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import AxeBuilder from '@axe-core/playwright';

import { splitExperience } from '../../src/lib/content/experience';
import { compareRangesDesc } from '../../src/lib/content/ordering';
import type { Experience } from '../../src/lib/content/schemas';
import { parseYamlList } from '../../src/lib/content/yaml';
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
    await expect(page.locator('main p strong').first()).toBeVisible();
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

test('the first screen is a living halftone, as decoration', async ({ page }) => {
  await page.goto('/about/');
  const stage = page.locator('[data-hero]');
  await expect(stage).toHaveAttribute('data-hero-state', 'canvas', { timeout: 10_000 });
  // The name is in the text on top of it.
  await expect(stage.locator('canvas')).toHaveAttribute('aria-hidden', 'true');
  await expect(stage.getByRole('img')).toHaveCount(0);
  await expect(stage.getByRole('button', { name: 'Pause animation' })).toBeVisible();
  await expect(page.locator('[data-bar-part="place"]')).toBeVisible();
  const bar = await page.locator('[data-bar-part="place"]').boundingBox();
  expect((bar?.y ?? 0) + (bar?.height ?? 0)).toBeLessThanOrEqual((page.viewportSize()?.height ?? 0) + 1);
});

test('with reduced motion the first screen shows the still', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/about/');
  await expect(page.locator('[data-hero] .hero-still img:visible')).toHaveCount(1);
  await expect(page.locator('[data-hero] canvas')).toHaveCount(0);
});

test('the strip of project pictures links to case studies', async ({ page, request }) => {
  await page.goto('/about/');
  const links = page.locator('[data-work-strip] a');
  expect(await links.count()).toBeGreaterThan(0);
  for (const link of await links.all()) {
    await expect(link).toHaveAccessibleName(/\S/);
    expect((await request.get((await link.getAttribute('href')) ?? '')).status()).toBe(200);
  }
});

test('the fixed panel does not cover the text of the first screen', async ({ page, isMobile }) => {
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
    // The pause button appears once the picture runs.
    await expect(page.locator('[data-hero-toggle]')).toBeVisible();
    for (const part of await page.locator('[data-hero] :is(h1, p, button)').all()) {
      const box = await part.boundingBox();
      if (!box) throw new Error('the text is not shown');
      const overlaps =
        box.x < panel.x + panel.width &&
        box.x + box.width > panel.x &&
        box.y < panel.y + panel.height &&
        box.y + box.height > panel.y;
      expect(overlaps, `${width}x${height}`).toBe(false);
    }
  }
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

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the still is shown and the panel cards stay folded', async ({ page, isMobile }) => {
    await page.goto('/about/');
    await expect(page.locator('[data-hero] .hero-still img:visible')).toHaveCount(1);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    if (isMobile) return;
    const panel = await page.locator('[data-site-panel]').boundingBox();
    expect(panel?.height).toBeLessThan(100);
  });
});
