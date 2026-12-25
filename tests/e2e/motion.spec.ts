/**
 * Motion system (docs/13-v2-fidelity.md §5.5, §7). No page uses the reveal attributes yet, so the
 * tests add probe elements to the home page's HTML before the browser parses it.
 */
import { type Page } from '@playwright/test';
import { UI } from '../../src/lib/i18n/ui';
import { expect, test } from './helpers';

const SENTENCE =
  'A long probe sentence with <a href="#main">a link</a> and <strong>strong words</strong> that wraps over several lines.';

const PROBES = `
  <p data-reveal="lines" id="lines-probe" style="width: 14rem">${SENTENCE}</p>
  <p data-reveal="fade" id="fade-probe">Fading probe</p>
  <button type="button" id="scramble-probe"><span data-scramble>Scramble probe label</span></button>
  <p data-reveal="lines" id="low-probe" style="margin-top: 250vh">Far below the fold</p>
  <div data-media id="low-picture" style="margin-top: 100vh; width: 200px">
    <img src="/favicon.svg" width="200" height="200" alt="Low picture" />
  </div>
  <div data-media id="broken-picture"><img src="/missing-probe.png" alt="Broken picture" /></div>
  <div data-media id="no-picture">No picture here</div>
`;

async function addProbes(page: Page): Promise<void> {
  await page.route('**/', async (route) => {
    const response = await route.fetch();
    const body = (await response.text()).replace(/<body[^>]*>/, (tag) => `${tag}${PROBES}`);
    await route.fulfill({ response, body });
  });
}

const motionOn = (page: Page) => expect(page.locator('html')).toHaveAttribute('data-motion', 'on');
const opacity = (page: Page, selector: string) =>
  page.locator(selector).evaluate((element) => getComputedStyle(element).opacity);

test.describe('motion', () => {
  test.beforeEach(async ({ page }) => addProbes(page));

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('shows every text', async ({ page }) => {
      await page.goto('/');

      await expect(page.locator('html')).not.toHaveClass(/motion-ready/);
      for (const id of ['#lines-probe', '#fade-probe', '#low-probe']) {
        expect(await opacity(page, id)).toBe('1');
      }
    });
  });

  test('shows the text when the scripts fail to load', async ({ page }) => {
    await page.route('**/_astro/*.js', (route) => route.abort());
    await page.goto('/');

    await expect(page.locator('html')).not.toHaveClass(/motion-ready/, { timeout: 10_000 });
    expect(await opacity(page, '#low-probe')).toBe('1');
  });

  test('reveals lines in view and puts the original markup back', async ({ page }) => {
    await page.goto('/');
    await motionOn(page);
    const probe = page.locator('#lines-probe');

    await expect(probe.locator('[data-reveal-line]').nth(1)).toBeAttached();
    await expect(probe.locator('[data-reveal-visual]')).toHaveAttribute('aria-hidden', 'true');
    await expect(probe.getByRole('link')).toHaveCount(1);
    await expect(probe.locator('[data-reveal-line]')).toHaveCount(0);
    expect(await probe.innerHTML()).toBe(SENTENCE);
  });

  test('keeps text below the fold hidden until it is scrolled into view', async ({ page }) => {
    await page.goto('/');
    await motionOn(page);
    expect(await opacity(page, '#low-probe')).toBe('0');

    await page.locator('#low-probe').scrollIntoViewIfNeeded();

    await expect(page.locator('#low-probe')).toHaveAttribute('data-revealed', '');
    await expect(page.locator('#low-probe')).toHaveCSS('opacity', '1');
  });

  test('rewraps the text after a resize', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#lines-probe [data-reveal-line]').first()).toBeAttached();

    await page.setViewportSize({ width: 360, height: 640 });

    await expect(page.locator('#lines-probe [data-reveal-line]')).toHaveCount(0);
    expect(await page.locator('#lines-probe').innerHTML()).toBe(SENTENCE);
  });

  test('keeps the accessible name and the text while and after scrambling', async ({ page }) => {
    await page.goto('/');
    await motionOn(page);
    const button = page.locator('#scramble-probe');
    await expect(button.locator('[data-scramble-fx]')).toHaveCount(0);

    for (const trigger of [() => button.focus(), () => button.dispatchEvent('pointerenter')]) {
      await trigger();
      await expect(button.locator('[data-scramble-fx]').first()).toBeAttached();
      await expect(button).toHaveAccessibleName('Scramble probe label');
      await expect(button.locator('[data-scramble-fx]')).toHaveCount(0);
      await expect(button).toHaveText('Scramble probe label');
    }
  });

  test('runs no animation under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await motionOn(page);
    await page.locator('#scramble-probe').focus();

    for (const id of ['#lines-probe', '#fade-probe', '#low-probe']) {
      expect(await opacity(page, id)).toBe('1');
    }
    await expect(page.locator('[data-reveal-line], [data-scramble-fx]')).toHaveCount(0);
    await expect(page.locator('html')).not.toHaveClass(/lenis/);
  });

  test('shows everything when reduced motion is turned on while the page is open', async ({ page }) => {
    await page.goto('/');
    await motionOn(page);

    await page.emulateMedia({ reducedMotion: 'reduce' });

    await expect(page.locator('#low-probe')).toHaveCSS('opacity', '1');
    await expect(page.locator('[data-reveal-line]')).toHaveCount(0);
    await expect(page.locator('html')).not.toHaveClass(/lenis/);
  });

  test('prints every text', async ({ page }) => {
    await page.goto('/');
    await motionOn(page);

    await page.emulateMedia({ media: 'print' });

    await expect(page.locator('#low-probe')).toHaveCSS('opacity', '1');
  });

  test('masks a picture until it is seen, grows its dots, then drops the mask', async ({ page }) => {
    await page.goto('/');
    await motionOn(page);
    const host = page.locator('#low-picture');
    const picture = host.locator('img');
    await expect.poll(() => picture.evaluate((img: HTMLImageElement) => img.complete)).toBe(true);
    await expect(host).not.toHaveAttribute('data-loaded');
    await expect(picture).toHaveCSS('mask-image', /radial-gradient/);
    await expect(picture).toHaveCSS('transition-property', '--dots');
    expect(await picture.evaluate((img) => getComputedStyle(img).getPropertyValue('--dots'))).toBe('0');

    await host.scrollIntoViewIfNeeded();

    await expect(host).toHaveAttribute('data-loaded', '');
    await expect(host).toHaveAttribute('data-shown', '');
    await expect(picture).toHaveCSS('mask-image', 'none');
  });

  test('never masks a failed picture or a wrapper without one', async ({ page }) => {
    await page.goto('/');
    await motionOn(page);

    for (const id of ['#broken-picture', '#no-picture']) {
      await expect(page.locator(id)).toHaveAttribute('data-loaded', '');
      await expect(page.locator(id)).toHaveAttribute('data-shown', '');
    }
    await expect(page.locator('#broken-picture img')).toHaveCSS('mask-image', 'none');
  });

  test('shows pictures whole under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await motionOn(page);
    const picture = page.locator('#low-picture img');

    await expect(picture).toHaveCSS('mask-image', 'none');
    await picture.scrollIntoViewIfNeeded();
    await expect(page.locator('#low-picture')).toHaveAttribute('data-shown', '');
  });

  test('smooths scrolling for a mouse only', async ({ page, isMobile }) => {
    await page.goto('/');
    await motionOn(page);

    if (isMobile) await expect(page.locator('html')).not.toHaveClass(/lenis/);
    else await expect(page.locator('html')).toHaveClass(/lenis/);
  });

  test('a press on a scrambling link hits the link, not text that is replaced', async ({ page }) => {
    await page.goto('/stats/');
    const link = page.getByRole('contentinfo').getByRole('link', { name: UI.en['footer.cvVariants'] });
    await link.scrollIntoViewIfNeeded();
    // Safari sends no click when the pressed node is gone at release (T20.4).
    const hit = await link.evaluate(async (element) => {
      while (element.querySelector('[data-scramble-word]')) await new Promise(requestAnimationFrame);
      element.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
      const word = element.querySelector('[data-scramble-word]');
      if (!word) return 'no scramble';
      const box = word.getBoundingClientRect();
      const target = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
      if (!target || !element.contains(target)) return 'another element';
      return target.closest('[data-scramble-word]') ? 'the word' : 'the link';
    });
    expect(hit).toBe('the link');
  });

  test('anchor links still land below the navigation pill', async ({ page }) => {
    await page.goto('/');
    await motionOn(page);
    const link = page.locator('#lines-probe').getByRole('link');
    await expect(page.locator('#lines-probe [data-reveal-line]')).toHaveCount(0);

    await link.press('Enter');

    await expect(page).toHaveURL(/#main$/);
    await expect
      .poll(() => page.locator('#main').evaluate((main) => Math.round(main.getBoundingClientRect().top)))
      .toBe(80);
  });
});
