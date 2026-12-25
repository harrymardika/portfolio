import { expect, test } from './helpers';

const TARGET_STYLE =
  'position: fixed; top: 200px; left: 200px; width: 160px; height: 80px; z-index: 9999; background: transparent;';

test.describe('cursor label', () => {
  test('shows the data-cursor text over an element and hides it when the pointer leaves', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Hover is not available on touch devices.');
    await page.goto('/');
    await page.evaluate((style) => {
      const target = document.createElement('div');
      target.id = 'cursor-probe';
      target.setAttribute('data-cursor', 'View');
      target.setAttribute('style', style);
      document.body.append(target);
    }, TARGET_STYLE);

    const label = page.locator('[data-cursor-label]');
    await expect(label).toBeHidden();

    await page.mouse.move(250, 240);

    await expect(label).toBeVisible();
    await expect(label).toHaveText('View');
    await expect(label).toHaveAttribute('aria-hidden', 'true');

    await page.mouse.move(900, 600);

    await expect(label).toBeHidden();
  });

  test('stays hidden when reduced motion is requested', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Hover is not available on touch devices.');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await page.evaluate((style) => {
      const target = document.createElement('div');
      target.setAttribute('data-cursor', 'View');
      target.setAttribute('style', style);
      document.body.append(target);
    }, TARGET_STYLE);

    await page.mouse.move(250, 240);

    await expect(page.locator('[data-cursor-label]')).toBeHidden();
  });
});

test.describe('cursor trail', () => {
  const trail = '[data-cursor-trail]';

  for (const path of ['/', '/about/', '/projects/', '/messages/']) {
    test(`dots follow the pointer on ${path}, then die out`, async ({ page, isMobile }) => {
      test.skip(isMobile, 'There is no pointer to follow on touch devices.');
      await page.goto(path);
      const canvas = page.locator(trail);
      await expect(canvas).toBeHidden();
      await page.mouse.move(300, 300);
      await page.mouse.move(500, 340, { steps: 8 });
      await expect(canvas).toBeVisible();
      await expect(canvas).toHaveCSS('pointer-events', 'none');
      await expect(canvas).toHaveAttribute('aria-hidden', 'true');
      await expect(canvas).toBeHidden({ timeout: 4000 });
    });
  }

  test('the dots stay out of the text of the first screen', async ({ page, isMobile }) => {
    test.skip(isMobile, 'There is no pointer to follow on touch devices.');
    await page.goto('/');
    const box = await page.locator('[data-hero] p[data-hero-quiet]').boundingBox();
    if (!box) throw new Error('the tagline is not shown');
    const middle = box.y + box.height / 2;
    await page.mouse.move(box.x - 60, middle);
    await page.mouse.move(box.x + box.width / 2, middle, { steps: 12 });
    const count = (inside: boolean): Promise<number> =>
      page.locator(trail).evaluate(
        (element, { box, inside }) => {
          const canvas = element as HTMLCanvasElement;
          const ratio = canvas.width / window.innerWidth;
          const x = inside ? box.x + 2 : box.x - 60;
          const width = inside ? box.width - 4 : 56;
          const data = canvas
            .getContext('2d')
            ?.getImageData(x * ratio, (box.y + 2) * ratio, width * ratio, (box.height - 4) * ratio).data;
          return data?.filter((value, i) => i % 4 === 3 && value > 0).length ?? -1;
        },
        { box, inside },
      );
    await expect.poll(() => count(false)).toBeGreaterThan(0);
    expect(await count(true)).toBe(0);
  });

  test('there is no trail with reduced motion', async ({ page, isMobile }) => {
    test.skip(isMobile, 'There is no pointer to follow on touch devices.');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await page.mouse.move(300, 300);
    await page.mouse.move(500, 340, { steps: 8 });
    await expect(page.locator(trail)).toBeHidden();
  });
});
