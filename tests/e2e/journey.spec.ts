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

test('two milestones show a picture that stays out of the name of its button, in EN and in ID', async ({
  page,
}) => {
  for (const [path, name] of [
    ['/', /^2026 Founder Decklify : Read the story$/],
    ['/id/', /^2026 Pendiri Decklify : /],
  ] as const) {
    await page.goto(path);
    const pictures = page.locator(`${rows} > button [data-media] img`);
    await expect(pictures).toHaveCount(2);
    for (const picture of await pictures.all()) await expect(picture).toHaveAttribute('alt', '');
    await expect(page.locator(rows).last().getByRole('button').first()).toHaveAccessibleName(name);
  }
});

test('three milestones show a pixel icon instead of a picture', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator(`${rows} > :is(button, div) > svg`)).toHaveCount(3);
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
