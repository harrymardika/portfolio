import AxeBuilder from '@axe-core/playwright';
import { type Page } from '@playwright/test';
import { expect, test, setTheme } from './helpers';

const rows = '#journey ol > li';

// The first span of each row is its year label, "[ 2024 ]" (the row is a button with a story, or a plain div).
const years = async (page: Page) =>
  (await page.locator(`${rows} > :is(button, div) > span:first-child`).allTextContents()).map((text) =>
    text.replace(/[[\]\s]/g, ''),
  );

test('the journey lists every milestone as a row, oldest first', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#journey h2')).toHaveText('From student to founder.');
  await expect(page.locator(rows)).toHaveCount(5);
  const shown = (await years(page)).map(Number);
  expect([...shown].sort((a, b) => a - b)).toEqual(shown);
});

test('a milestone with a story opens its story in a dialog and closes it with Escape', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /Founder.*Read the story/ }).click();
  const dialog = page.getByRole('dialog', { name: 'Founder' });
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText('Decklify');
  await expect(dialog.locator('strong').first()).toBeVisible();
  await expect(dialog).not.toContainText('**');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
});

test('the journey is translated on /id/', async ({ page }) => {
  await page.goto('/id/');
  await expect(page.locator('#journey h2')).toHaveText('Dari mahasiswa menjadi pendiri.');
  await expect(page.locator(rows)).toHaveCount(5);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('shows every milestone and the story still opens with the Popover API', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator(rows)).toHaveCount(5);
    await page.getByRole('button', { name: /Founder.*Read the story/ }).click();
    const dialog = page.getByRole('dialog', { name: 'Founder' });
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  });
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`the journey has no serious accessibility violations (${colorScheme})`, async ({ page }) => {
    await setTheme(page, colorScheme);
    await page.goto('/');
    const results = await new AxeBuilder({ page })
      .include('#journey')
      .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
      .analyze();
    const serious = results.violations
      .filter((v) => v.impact === 'serious' || v.impact === 'critical')
      .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
    expect(serious).toEqual([]);
  });
}

test('three milestones show a picture with alt text, in EN and in ID', async ({ page }) => {
  await page.goto('/');
  const pictures = page.locator(`${rows} > :is(button, div) [data-media] img`);
  await expect(pictures).toHaveCount(3);
  const en = await pictures.evaluateAll((imgs) => imgs.map((img) => img.getAttribute('alt') ?? ''));
  for (const alt of en) expect(alt.trim()).not.toBe('');

  await page.goto('/id/');
  const idPictures = page.locator(`${rows} > :is(button, div) [data-media] img`);
  await expect(idPictures).toHaveCount(3);
  const id = await idPictures.evaluateAll((imgs) => imgs.map((img) => img.getAttribute('alt') ?? ''));
  for (const [i, alt] of id.entries()) {
    expect(alt.trim()).not.toBe('');
    expect(alt).not.toBe(en[i]);
  }
});

test('two milestones show a pixel icon instead of a picture', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator(`${rows} > :is(button, div) > svg`)).toHaveCount(2);
});

test('the journey does not scroll sideways on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.locator('#journey')).toBeVisible();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
});
