/**
 * Cross-document page transitions (T19.3, D47 A, src/styles/transitions.css). Only renderer-initiated
 * navigations (links, scripts, history) get a transition, so the tests never use `page.goto` for the
 * navigation under test.
 */
import { expect, type Page, test } from '@playwright/test';

import { buildCsp, inlineScripts, scriptHash } from '../../src/lib/security/csp';

interface Reveal {
  path: string;
  transition: boolean;
}

const PILL = "[data-vt='pill'], body:not(:has([data-vt='pill'])) > header:has(> nav)";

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
      const { viewTransition } = event as Event & { viewTransition: unknown };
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

const pillName = (page: Page): Promise<string> =>
  page
    .locator(PILL)
    .first()
    .evaluate((element) => getComputedStyle(element).viewTransitionName);

test.describe('page transitions', () => {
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

  test('keeps the pill still and names every element only once', async ({ page }) => {
    await watch(page);

    for (const path of ['/', '/about/', '/projects/']) {
      await open(page, path);
      const found = await names(page);

      expect(await pillName(page)).toBe('nav-pill');
      expect(found).toEqual([...new Set(found)]);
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
