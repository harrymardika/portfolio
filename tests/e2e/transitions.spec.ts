/**
 * Cross-document page transitions (T19.3, D47 A, src/styles/transitions.css). Only renderer-initiated
 * navigations (links, scripts, history) get a transition, so the tests never use `page.goto` for the
 * navigation under test.
 */
import { type Page } from '@playwright/test';
import { expect, test } from './helpers';

import { buildCsp, inlineScripts, scriptHash } from '../../src/lib/security/csp';

interface Named {
  pill: string;
  panel: string;
  animated: string[];
}

interface Reveal {
  path: string;
  transition: boolean;
}

/**
 * Records every `pagereveal` and CSP violation across navigations, serves each page with the
 * production policy (`astro preview` sends none), stubs the APIs the preview server does not have, and
 * returns the list of console and page errors.
 */
async function watch(page: Page): Promise<string[]> {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));

  await page.addInitScript(() => {
    const record = (key: string, value: unknown): void => {
      const list = JSON.parse(sessionStorage.getItem(key) ?? '[]') as unknown[];
      sessionStorage.setItem(key, JSON.stringify([...list, value]));
    };
    addEventListener('pagereveal', (event) => {
      const { viewTransition } = event as Event & { viewTransition: ViewTransition | null };
      void viewTransition?.ready.then(() => {
        const animated = document.getAnimations().map((animation) => animation.effect as KeyframeEffect);
        record('e2e-names', {
          pill: getComputedStyle(document.querySelector('[data-site-pill]') as Element).viewTransitionName,
          panel: getComputedStyle(document.querySelector('[data-site-panel]') as Element).viewTransitionName,
          animated: animated.map((effect) => effect.pseudoElement),
        });
      });
      record('e2e-reveals', { path: location.pathname, transition: Boolean(viewTransition) });
    });
    document.addEventListener('securitypolicyviolation', (event) => {
      record('e2e-violations', `${event.violatedDirective} ${event.blockedURI}`);
    });
  });

  await page.route('**/*', async (route) => {
    if (route.request().resourceType() !== 'document') return route.fallback();
    const response = await route.fetch();
    const hashes = inlineScripts(await response.text()).map(scriptHash);
    // Without upgrade-insecure-requests: the test server speaks plain http.
    const policy = buildCsp(hashes).replace('; upgrade-insecure-requests', '');
    await route.fulfill({
      response,
      headers: { ...response.headers(), 'content-security-policy': policy },
    });
  });
  await page.route('**/api/**', (route) => route.fulfill({ json: {} }));
  return errors;
}

const stored = <T>(page: Page, key: string): Promise<T[]> =>
  page.evaluate((name) => JSON.parse(sessionStorage.getItem(name) ?? '[]') as T[], key);

/** Waits for the page to be rendered and uncovered: before its first frame there is nothing to animate. */
async function settled(page: Page, path: string): Promise<void> {
  await expect(page).toHaveURL((url) => url.pathname === path);
  await expect
    .poll(async () => (await stored<Reveal>(page, 'e2e-reveals')).at(-1)?.path, { message: path })
    .toBe(path);
  await expect(page.locator('html')).not.toHaveAttribute('data-loader');
}

async function open(page: Page, path: string): Promise<void> {
  await page.goto(path);
  await settled(page, path);
}

/** Navigates the way a link does and tells whether the new page got a view transition. */
async function navigate(page: Page, path: string): Promise<boolean> {
  await page.evaluate((url) => location.assign(url), path);
  await settled(page, path);
  return (await stored<Reveal>(page, 'e2e-reveals')).at(-1)?.transition ?? false;
}

/** Computed `view-transition-name`s of the page, without `none` and the built-in `root`. */
const names = (page: Page): Promise<string[]> =>
  page.evaluate(() =>
    [...document.querySelectorAll('body, body *')]
      .map((element) => getComputedStyle(element).viewTransitionName)
      .filter((name) => name !== 'none' && name !== 'root'),
  );

test.describe('page transitions', () => {
  test.skip(
    ({ browserName }) => browserName === 'firefox',
    'Firefox has no cross-document transitions (D47).',
  );

  for (const [from, to] of [
    ['/', '/about/'],
    ['/id/', '/id/about/'],
  ] as const) {
    test(`animates the navigation from ${from} to ${to}`, async ({ page }) => {
      const errors = await watch(page);
      await open(page, from);

      expect(await navigate(page, to)).toBe(true);
      expect(await stored(page, 'e2e-violations')).toEqual([]);
      expect(errors).toEqual([]);
    });
  }

  test('keeps the pill and the panel still, and names them only during the transition', async ({ page }) => {
    await watch(page);
    await open(page, '/');
    expect(await names(page)).toEqual([]);

    for (const path of ['/about/', '/projects/']) {
      expect(await navigate(page, path)).toBe(true);
      await expect.poll(async () => (await stored<Named>(page, 'e2e-names')).length).toBeGreaterThan(0);
      const during = (await stored<Named>(page, 'e2e-names')).at(-1);
      expect(during).toMatchObject({ pill: 'nav-pill', panel: 'top-panel' });
      expect(during?.animated).toContain('::view-transition-new(root)');
      expect(during?.animated.join()).not.toMatch(/nav-pill|top-panel/);
      // A name left behind would cut off the backdrop blur of the pill and its menu.
      await expect(page.locator('html')).not.toHaveAttribute('data-vt');
      expect(await names(page)).toEqual([]);
    }
  });

  test('has no transition and no names with reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await watch(page);
    await open(page, '/');

    expect(await names(page)).toEqual([]);
    expect(await navigate(page, '/about/')).toBe(false);
  });

  test('has no transition to or from a print page', async ({ page }) => {
    await watch(page);
    await open(page, '/');

    expect(await navigate(page, '/print/cv/')).toBe(false);
    expect(await navigate(page, '/about/')).toBe(false);
  });

  test('restores the scroll position when going back', async ({ page }) => {
    const errors = await watch(page);
    await open(page, '/');
    await page.evaluate(() => scrollTo({ top: 900, behavior: 'instant' }));
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(900);
    await navigate(page, '/about/');

    await page.evaluate(() => history.back());
    await settled(page, '/');

    await expect.poll(() => page.evaluate(() => Math.abs(scrollY - 900))).toBeLessThan(5);
    expect(errors).toEqual([]);
  });
});
