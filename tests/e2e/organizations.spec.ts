import { type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { findOrganization } from '../../src/lib/content/organizations';
import { compareRangesDesc } from '../../src/lib/content/ordering';
import {
  organizationSchema,
  type Experience,
  type Organization,
} from '../../src/lib/content/schemas/entities';
import { parseYamlList } from '../../src/lib/content/yaml';
import { expect, test } from './helpers';

const content = (file: string) =>
  readFileSync(join(import.meta.dirname, '..', '..', 'content', file), 'utf8');

/**
 * Organisations as the home page lists them: first appearance in experience.yaml (newest first, web only),
 * each once and directly followed by the `program` names of its roles. Written out here rather than imported,
 * so the page is checked against the rule. Read from content/, so adding a role or a logo does not break it.
 */
function marqueeNames(): string[] {
  const items = parseYamlList(content('experience.yaml'), 'items') as unknown as Experience[];
  const shown = items.filter((item) => item.show_on_web !== false).sort(compareRangesDesc);
  const organisations = [...new Set(shown.map((item) => item.organization))];
  return organisations.flatMap((organisation) => [
    organisation,
    ...new Set(
      shown.flatMap((item) => (item.organization === organisation && item.program ? [item.program] : [])),
    ),
  ]);
}

const organizations: Organization[] = parseYamlList(content('organizations.yaml'), 'items').map((item) =>
  organizationSchema.parse(item),
);

/** The first copy of the track: the one screen readers and the tests read. */
const firstCopy = (page: Page) => page.locator('.marquee-track > ul').first().locator('li');

test('the organisations marquee lists every organisation from experience.yaml, in order', async ({
  page,
}) => {
  const names = marqueeNames();
  expect(names.length).toBeGreaterThan(0);
  for (const path of ['/', '/id/']) {
    await page.goto(path);
    const texts = await firstCopy(page).allTextContents();
    expect(texts).toHaveLength(names.length);
    names.forEach((name, index) => expect(texts[index], `position ${index}`).toContain(name));
  }
});

test('the Student Ambassador programme follows Google, and its About row shows its logo', async ({
  page,
}) => {
  await page.goto('/');
  const texts = (await firstCopy(page).allTextContents()).map((text) => text.replace(/\s+/g, ' ').trim());
  const google = texts.findIndex((text) => /^Google ?Google$/.test(text));
  expect(google).toBeGreaterThanOrEqual(0);
  expect(texts[google + 1]).toContain('Google Student Ambassador');

  await page.goto('/about/');
  // The logo file in the row's mask is the programme's, and the row still names the organisation.
  const row = page.locator('#leadership li').filter({ hasText: 'Student Ambassador' });
  await expect(row).toContainText('Google · ');
  await expect(row.locator('[data-org-logo]')).toHaveAttribute('style', /google-student-ambassador\./);
});

test('the second copy of the marquee is hidden from screen readers', async ({ page }) => {
  await page.goto('/');
  const copies = page.locator('.marquee-track > ul');
  await expect(copies).toHaveCount(2);
  await expect(copies.first()).not.toHaveAttribute('aria-hidden', 'true');
  await expect(copies.nth(1)).toHaveAttribute('aria-hidden', 'true');
  await expect(copies.nth(1).locator('li')).toHaveCount(marqueeNames().length);
});

test('organisations with a logo show a sized mask and no image, organisations without one show text', async ({
  page,
}) => {
  // Only the site's own built assets (the logo files among them): the preview server has no assistant service.
  const isAsset = (url: string) => new URL(url).pathname.startsWith('/_astro/');
  const failed: string[] = [];
  const loaded: string[] = [];
  page.on('response', (response) => {
    if (!isAsset(response.url())) return;
    if (response.status() >= 400) failed.push(`${response.status()} ${response.url()}`);
    else loaded.push(new URL(response.url()).pathname);
  });
  page.on('requestfailed', (request) => {
    if (isAsset(request.url())) failed.push(`failed ${request.url()}`);
  });

  await page.goto('/');
  await page.waitForLoadState('networkidle');

  const items = firstCopy(page);
  const names = marqueeNames();
  for (const [index, name] of names.entries()) {
    const organization = findOrganization(name, organizations);
    const item = items.nth(index);
    if (organization?.logo) {
      const mask = item.locator('[data-org-logo]');
      await expect(mask, name).toHaveCount(1);
      const box = await mask.boundingBox();
      expect(box?.width, `${name} logo width`).toBeGreaterThan(0);
      expect(box?.height, `${name} logo height`).toBeGreaterThan(0);
      await expect(item.locator('img'), name).toHaveCount(0);
      const maskImage = await mask.evaluate(
        (element) =>
          getComputedStyle(element).getPropertyValue('mask-image') ||
          getComputedStyle(element).getPropertyValue('-webkit-mask-image'),
      );
      expect(maskImage, `${name} mask`).toContain('url(');
    } else {
      await expect(item.locator('[data-org-logo]'), name).toHaveCount(0);
      await expect(item, name).toContainText(organization?.short ?? name);
    }
  }
  expect(failed).toEqual([]);
  // Every logo file named in content/ was fetched for its mask.
  for (const name of names) {
    const logo = findOrganization(name, organizations)?.logo;
    if (!logo) continue;
    const file = logo.slice(logo.lastIndexOf('/') + 1, logo.lastIndexOf('.'));
    await expect.poll(() => loaded.some((path) => path.startsWith(`/_astro/${file}.`)), name).toBe(true);
  }
});

test('logo boxes take their size from CSS, so the marquee does not shift when logos load', async ({
  page,
}) => {
  await page.goto('/');
  const masks = page.locator('.marquee-track > ul').first().locator('[data-org-logo]');
  const count = await masks.count();
  expect(count).toBe(marqueeNames().filter((name) => findOrganization(name, organizations)?.logo).length);
  for (let index = 0; index < count; index += 1) {
    const size = await masks.nth(index).evaluate((element) => {
      const style = getComputedStyle(element);
      return { height: style.height, aspectRatio: style.aspectRatio };
    });
    // 40px for a logo with lettering, 32px for a bare mark (OrgLogo).
    expect(['32px', '40px']).toContain(size.height);
    expect(size.aspectRatio).not.toBe('auto');
  }
});

// The names behind the logos are visually hidden, so they can widen the page without being seen. On a phone a
// wide page also zooms out and pushes the header away, so compare with the real screen width, not innerWidth.
test('the marquee does not widen the page with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const path of ['/', '/id/']) {
    await page.goto(path);
    await expect(page.locator('.marquee-track [data-org-logo]').first()).toBeAttached();
    const width = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(width, path).toBeLessThanOrEqual(page.viewportSize()?.width ?? 0);
  }
});
