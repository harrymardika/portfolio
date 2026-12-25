import AxeBuilder from '@axe-core/playwright';
import { type Page } from '@playwright/test';

import { fill } from '../../src/lib/i18n/format';
import { UI } from '../../src/lib/i18n/ui';
import { expect, test, publishedCaseStudies, setTheme } from './helpers';

test('the header links to Projects and marks the current page', async ({ page }) => {
  // The pages are in the pill's menu popover at every width (T18.2).
  const mainNav = async () => {
    await page.getByRole('button', { name: 'Menu' }).click();
    return page.getByRole('navigation', { name: 'Main' });
  };
  await page.goto('/');
  await (await mainNav()).getByRole('link', { name: 'Projects' }).click();
  await expect(page).toHaveURL(/\/projects\/$/);
  await expect((await mainNav()).getByRole('link', { name: 'Projects' })).toHaveAttribute(
    'aria-current',
    'page',
  );
});

// Drafts are hidden by isPublished (tests/unit/content/helpers.test.ts); no case study is a draft right now.
test('the list shows case studies first, then GitHub repos @fixture', async ({ page }) => {
  await page.goto('/projects/');
  await expect(page.getByRole('heading', { level: 1, name: 'Projects' })).toBeVisible();
  const titles = await page.locator('[data-project] h2').allTextContents();
  expect(titles.map((t) => t.trim())).toEqual([
    // Published case studies in the site's order (featured by `order`, then newest year, then title),
    // derived from content/projects/ so publishing a new one never breaks this test.
    ...publishedCaseStudies().map((project) => project.title),
    // From tests/fixtures/github.json (e2e builds never call the GitHub API), newest push first.
    'fixture-vision-toolkit',
    'Fixture grouped project',
  ]);
});

test('a GitHub repo card links to GitHub and shows its language, stars, and topics @fixture', async ({
  page,
}) => {
  await page.goto('/projects/');
  const card = page.locator('[data-project-kind="github"]').filter({ hasText: 'fixture-vision-toolkit' });
  await expect(card).toHaveCount(1);
  // The owner's description from github.yaml wins over the GitHub one.
  await expect(card).toContainText('Test fixture: a GitHub repository without a case study.');
  await expect(card.getByRole('link', { name: 'fixture-vision-toolkit' })).toHaveAttribute(
    'href',
    'https://github.com/harrymardika/fixture-vision-toolkit',
  );
  await expect(card).toContainText('GitHub');
  await expect(card).toContainText('Python · 2026 · ★ 3');
  await expect(card.getByRole('list', { name: 'Technologies' }).getByRole('listitem')).toHaveText([
    'Python',
    'computer-vision',
  ]);
});

test('a project split across repositories shows as one card linked to its first repo @fixture', async ({
  page,
}) => {
  await page.goto('/projects/');
  const card = page.locator('[data-project-kind="github"]').filter({ hasText: 'Fixture grouped project' });
  await expect(card).toHaveCount(1);
  await expect(card).toContainText('TypeScript · 2025 · 2 repositories');
  await expect(card.getByRole('link', { name: 'Fixture grouped project' })).toHaveAttribute(
    'href',
    'https://github.com/harrymardika/fixture-group-api',
  );
});

test('GitHub repos stay off the home page, which shows featured case studies only', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#work [data-project-kind="github"]')).toHaveCount(0);
  // Featured case studies only, at most four (T18.3).
  const featured = publishedCaseStudies()
    .filter((project) => project.featured)
    .slice(0, 4);
  await expect(page.locator('#work > ul > li')).toHaveCount(featured.length);
  for (const project of featured) {
    await expect(page.locator(`#work a[href="/projects/${project.slug}/"]`).first()).toBeVisible();
  }
});

test('GitHub cards are translated on /id/ @fixture', async ({ page }) => {
  await page.goto('/id/projects/');
  const card = page.locator('[data-project-kind="github"]').filter({ hasText: 'fixture-vision-toolkit' });
  await expect(card).toContainText('★ 3');
  await expect(card).toContainText('Fixture uji: repositori GitHub tanpa studi kasus.');
  await expect(
    page.locator('[data-project-kind="github"]').filter({ hasText: 'Fixture grouped' }),
  ).toContainText('2 repositori');
});

test('a card opens its case study, which links back to the list', async ({ page }) => {
  await page.goto('/projects/');
  await page.getByRole('link', { name: 'Decklify' }).click();
  await expect(page).toHaveURL(/\/projects\/decklify\/$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Decklify' })).toBeVisible();
  await expect(page.getByRole('link', { name: /Visit site/ })).toHaveAttribute('href', 'https://decklify.id');
  await expect(page.getByRole('heading', { level: 2, name: 'Problem' })).toBeVisible();
  await page.getByRole('link', { name: UI.en['projects.backToWork'] }).click();
  await expect(page).toHaveURL(/\/projects\/$/);
});

test.describe('the summary toggle without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('a row opens its summary with the ( + ) toggle', async ({ page }) => {
    await page.goto('/projects/');
    const row = page.locator('[data-project]').first();
    const details = row.locator('details');
    await expect(details).not.toHaveAttribute('open', '');
    await row.locator('summary').click();
    await expect(details).toHaveAttribute('open', '');
    await expect(details.locator('p').first()).toBeVisible();
  });
});

test('a case study ends with a link to the next one in the site order, wrapping to the first', async ({
  page,
}) => {
  const studies = publishedCaseStudies();
  test.skip(studies.length < 2, 'needs two case studies to have a next one');
  const [first, second] = studies;
  await page.goto(`/projects/${first?.slug ?? ''}/`);
  await expect(page.getByRole('link', { name: /Next project/ })).toHaveAttribute(
    'href',
    `/projects/${second?.slug ?? ''}/`,
  );
  const last = studies[studies.length - 1];
  await page.goto(`/projects/${last?.slug ?? ''}/`);
  await expect(page.getByRole('link', { name: /Next project/ })).toHaveAttribute(
    'href',
    `/projects/${first?.slug ?? ''}/`,
  );
});

test('Indonesian case studies show the Indonesian body when it exists', async ({ page }) => {
  const translated = publishedCaseStudies().find((project) => project.translated);
  test.skip(!translated, 'no case study has an Indonesian body');
  await page.goto(`/id/projects/${translated?.slug ?? ''}/`);
  await expect(page.getByText('Studi kasus ini ditulis dalam bahasa Inggris.')).toHaveCount(0);
  await expect(page.locator('.prose')).not.toHaveAttribute('lang', 'en');
});

test('Indonesian case studies without a translation say the body is in English', async ({ page }) => {
  const untranslated = publishedCaseStudies().find((project) => !project.translated);
  test.skip(!untranslated, 'every case study has an Indonesian body');
  await page.goto(`/id/projects/${untranslated?.slug ?? ''}/`);
  await expect(page.getByText('Studi kasus ini ditulis dalam bahasa Inggris.')).toBeVisible();
  await expect(page.locator('.prose')).toHaveAttribute('lang', 'en');
});

test('the Indonesian Decklify case study is translated, with its header and links', async ({ page }) => {
  await page.goto('/id/projects/decklify/');
  await expect(page.getByRole('heading', { level: 2, name: 'Masalah' })).toBeVisible();
  await expect(page.getByRole('link', { name: /Kunjungi situs/ })).toBeVisible();
});

test('the home page shows selected projects with a link to all projects', async ({ page }) => {
  await page.goto('/');
  const section = page.locator('#work');
  await expect(section.locator('> ul > li')).toHaveCount(
    publishedCaseStudies()
      .filter((project) => project.featured)
      .slice(0, 4).length,
  );
  // T19.6: the "All projects" text link became the sticky "All work" button with the same count.
  const all = section.getByRole('link', { name: /^All work \( \d+ \)$/ });
  const promised = Number((await all.textContent())?.match(/\d+/)?.[0]);
  await all.click();
  await expect(page).toHaveURL(/\/projects\/$/);
  await expect(page.locator('[data-project-grid] > li')).toHaveCount(promised);
});

test('the All work button stays on screen with the work list and never covers the chat button', async ({
  page,
}) => {
  await page.route('**/api/ask/health', (route) => route.fulfill({ json: { ok: true, enabled: true } }));
  await page.goto('/');
  const button = page.locator('#work').getByRole('link', { name: /^All work/ });
  const chat = page.getByRole('button', { name: UI.en['ask.open'] });
  await page
    .locator('#work > ul > li')
    .first()
    .evaluate((element) => element.scrollIntoView({ behavior: 'instant' }));
  await expect(button).toBeInViewport();
  await expect(chat).toBeVisible();
  const [a, b] = [await button.boundingBox(), await chat.boundingBox()];
  if (!a || !b) throw new Error('Missing box');
  const overlaps = a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
  expect(overlaps, JSON.stringify({ button: a, chat: b })).toBe(false);
});

const visibleCards = '[data-project-grid] li:not([hidden]) > [data-project]';
const fieldButtons = 'button[data-category]:not([data-category=""])';

/** The search box sits behind the magnifier in the filter bar (T19.7). */
async function openSearch(page: Page, locale: 'en' | 'id' = 'en') {
  await page.getByRole('button', { name: UI[locale]['projects.openSearch'] }).click();
  const search = page.getByRole('searchbox', { name: UI[locale]['projects.search'] });
  await expect(search).toBeFocused();
  return search;
}

/** Read what the visible cards carry, so expectations follow content/ instead of hard-coding it. */
async function visibleData(page: Page): Promise<{ categories: string[]; search: string }[]> {
  return page.locator(visibleCards).evaluateAll((cards) =>
    cards.map((card) => ({
      categories: ((card as HTMLElement).dataset['categories'] ?? '').split(' '),
      search: ((card as HTMLElement).dataset['search'] ?? '').toLowerCase(),
    })),
  );
}

/** The first field button with its id and count, or null when content defines no useful fields. */
async function firstField(page: Page): Promise<{ id: string; count: number } | null> {
  const button = page.locator(fieldButtons).first();
  if ((await button.count()) === 0) return null;
  return {
    id: (await button.getAttribute('data-category')) ?? '',
    count: Number(await button.locator('.count').textContent()),
  };
}

/** A word (4+ letters) from the search text of the first card in a field: a query that must match. */
async function wordFrom(page: Page, field: string): Promise<string> {
  const cards = await visibleData(page);
  const card = cards.find((c) => c.categories.includes(field)) ?? cards[0];
  return card?.search.match(/[a-z]{4,}/)?.[0] ?? '';
}

test.describe('search and field filters', () => {
  test('a field button shows its projects, with the count it promises', async ({ page }) => {
    await page.goto('/projects/');
    const field = await firstField(page);
    test.skip(field === null, 'No field holds 2+ projects in content/profile.yaml');
    if (!field) return;
    const total = await page.locator('[data-project]').count();
    const button = page.locator(`button[data-category="${field.id}"]`);

    await button.click();
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator(visibleCards)).toHaveCount(field.count);
    for (const card of await visibleData(page)) expect(card.categories).toContain(field.id);
    await expect(page.locator('[data-filter-status]')).toHaveText(
      fill(UI.en['projects.results'], { shown: field.count, total }),
    );
    await expect(page).toHaveURL(new RegExp(`\\?filter=${field.id}$`));

    await page.getByRole('button', { name: new RegExp(`^${UI.en['projects.all']}`) }).click();
    await expect(page.locator(visibleCards)).toHaveCount(total);
    await expect(page).toHaveURL(/\/projects\/$/);
  });

  test('search narrows the list and combines with a field', async ({ page }) => {
    await page.goto('/projects/');
    const field = await firstField(page);
    const word = await wordFrom(page, field?.id ?? '');
    await (await openSearch(page)).fill(word);
    await expect(page).toHaveURL(new RegExp(`[?&]q=${word}`));
    const matches = await visibleData(page);
    expect(matches.length).toBeGreaterThan(0);
    for (const card of matches) expect(card.search).toContain(word);

    if (!field) return;
    await page.locator(`button[data-category="${field.id}"]`).click();
    const both = await visibleData(page);
    expect(both.length).toBeGreaterThan(0);
    for (const card of both) {
      expect(card.categories).toContain(field.id);
      expect(card.search).toContain(word);
    }
    expect(both.length).toBe(matches.filter((card) => card.categories.includes(field.id)).length);
  });

  test('no match says so and one click clears every filter', async ({ page }) => {
    await page.goto('/projects/');
    const total = await page.locator('[data-project]').count();
    const search = await openSearch(page);
    await search.fill('zzqx-nothing');
    await expect(page.locator(visibleCards)).toHaveCount(0);
    await expect(page.locator('[data-filter-status]')).toHaveText(UI.en['projects.noResults']);
    await page.getByRole('button', { name: UI.en['projects.clear'] }).click();
    await expect(page.locator(visibleCards)).toHaveCount(total);
    await expect(search).toBeFocused();
    await expect(page.getByRole('button', { name: UI.en['projects.clear'] })).toBeHidden();
  });

  test('a shared link opens the list already filtered', async ({ page }) => {
    await page.goto('/projects/');
    const field = await firstField(page);
    test.skip(field === null, 'No field holds 2+ projects in content/profile.yaml');
    if (!field) return;
    const word = await wordFrom(page, field.id);

    await page.goto(`/projects/?filter=${field.id}&q=${word}`);
    await expect(page.locator(`button[data-category="${field.id}"]`)).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('searchbox', { name: UI.en['projects.search'] })).toHaveValue(word);
    const cards = await visibleData(page);
    expect(cards.length).toBeGreaterThan(0);
    for (const card of cards) {
      expect(card.categories).toContain(field.id);
      expect(card.search).toContain(word);
    }
  });

  test('an unknown field in the link falls back to all projects and is dropped', async ({ page }) => {
    await page.goto('/projects/?filter=not-a-field');
    await expect(page.locator(visibleCards)).toHaveCount(await page.locator('[data-project]').count());
    await expect(page).toHaveURL(/\/projects\/$/);
  });

  test('the Indonesian page searches and labels in Indonesian', async ({ page }) => {
    await page.goto('/id/projects/');
    const total = await page.locator('[data-project]').count();
    await expect(page.locator('[data-filter-status]')).toHaveText(
      fill(UI.id['projects.results'], { shown: total, total }),
    );
    if ((await firstField(page)) !== null)
      await expect(page.getByRole('group', { name: UI.id['projects.filterLabel'] })).toBeVisible();
    await (await openSearch(page, 'id')).fill('zzqx-nothing');
    await expect(page.locator('[data-filter-status]')).toHaveText(UI.id['projects.noResults']);
  });

  test('the filter bar floats over the list and never covers a focused row or the footer', async ({
    page,
  }) => {
    await page.goto('/projects/');
    const bar = page.locator('[data-project-filter]');
    await page.locator('[data-project]').nth(3).scrollIntoViewIfNeeded();
    await expect(bar).toBeInViewport();

    // Tab down the list: the focused title link stays above the bar (WCAG 2.4.11).
    const links = page.locator('[data-project] h2 a');
    await links.first().focus();
    for (let index = 1; index < 8; index += 1) {
      await links.nth(index - 1).focus();
      await page.keyboard.press('Tab'); // the row's ( + ) toggle
      await page.keyboard.press('Tab'); // the next title
      await expect(links.nth(index)).toBeFocused();
      const link = await links.nth(index).boundingBox();
      const box = await bar.boundingBox();
      expect((link?.y ?? 0) + (link?.height ?? 0)).toBeLessThanOrEqual(box?.y ?? 0);
    }

    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight }));
    const footer = page
      .locator('footer')
      .filter({ has: page.locator('a') })
      .last();
    await expect
      .poll(async () => {
        const box = await bar.boundingBox();
        const end = await footer.boundingBox();
        return (box?.y ?? 0) + (box?.height ?? 0) <= (end?.y ?? 0);
      })
      .toBe(true);
  });

  test('the filter bar stays clear of the chat button', async ({ page }) => {
    for (const path of ['/projects/', '/id/projects/']) {
      await page.goto(path);
      // The chat stays hidden until its service answers; show it to measure the space it takes.
      await page.evaluate(() => {
        document.querySelector('[data-ask]')?.removeAttribute('hidden');
        window.scrollTo(0, 900);
      });
      const bar = await page.locator('[data-project-filter]').boundingBox();
      const chat = await page.locator('[data-ask-toggle]').boundingBox();
      expect((bar?.y ?? 0) + (bar?.height ?? 0)).toBeLessThanOrEqual(chat?.y ?? 0);
    }
  });

  test('Escape closes an empty search box and returns to the magnifier', async ({ page }) => {
    await page.goto('/projects/');
    const search = await openSearch(page);
    await search.press('Escape');
    await expect(search).toBeHidden();
    await expect(page.getByRole('button', { name: UI.en['projects.openSearch'] })).toBeFocused();
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('every project is listed and the filter stays hidden', async ({ page }) => {
      await page.goto('/projects/?filter=computer-vision&q=zzqx');
      await expect(page.locator('[data-project-filter]')).toBeHidden();
      await expect(page.locator(visibleCards)).toHaveCount(await page.locator('[data-project]').count());
    });
  });
});

// T17.1: every image in a case study's frontmatter is shown with its alt text, loads, and has a fixed
// size (width and height attributes, so nothing shifts); the Projects card shows a thumbnail.
const withImages = publishedCaseStudies().filter((study) => study.images.length > 0);

test('at least one case study has images', () => {
  expect(withImages.length).toBeGreaterThan(0);
});

for (const study of withImages) {
  test(`/projects/${study.slug}/ shows its ${study.images.length} image(s)`, async ({ page }) => {
    await page.goto(`/projects/${study.slug}/`);
    const figures = page.locator('[data-project-image] img');
    await expect(figures).toHaveCount(study.images.length);
    for (const image of study.images) {
      const img = page.locator(`[data-project-image="${image.kind}"] img`);
      await expect(img).toHaveAttribute('alt', image.alt.en);
      await expect(img).toHaveAttribute('width', /^\d+$/);
      await expect(img).toHaveAttribute('height', /^\d+$/);
      await img.scrollIntoViewIfNeeded();
      await expect
        .poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0))
        .toBe(true);
      // Only a cover sits in the first screen; the rest wait until they are scrolled to.
      await expect(img).toHaveAttribute('loading', image.kind === 'cover' ? 'eager' : 'lazy');
      // The eager cover is never masked; a lazy picture ends whole once it has been seen (T21.4).
      const host = img.locator('..');
      if (image.kind === 'cover') await expect(host).not.toHaveAttribute('data-media');
      else await expect(host).toHaveAttribute('data-shown', '');
      await expect(img).toHaveCSS('mask-image', 'none');
    }

    // Indonesian pages use the Indonesian alt text, or the English one until it is translated.
    const [first] = study.images;
    if (first) {
      await page.goto(`/id/projects/${study.slug}/`);
      await expect(page.locator(`[data-project-image="${first.kind}"] img`)).toHaveAttribute(
        'alt',
        first.alt.id ?? first.alt.en,
      );
    }

    await page.goto('/projects/');
    const card = page.locator('[data-project]', {
      has: page.getByRole('link', { name: study.title, exact: true }),
    });
    await expect(card.locator('[data-project-thumbnail]')).toHaveCount(1);
  });
}

for (const path of new Set([
  '/projects/',
  '/id/projects/decklify/',
  ...withImages.slice(0, 1).map((study) => `/id/projects/${study.slug}/`),
])) {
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

test('the search box stays on screen when nothing matches', async ({ page, isMobile }) => {
  if (isMobile) await page.setViewportSize({ width: 360, height: 640 });
  await page.goto('/projects/');
  await page.locator('[data-filter-toggle]').click();
  const input = page.getByRole('searchbox');
  await input.fill('zzzz');
  await expect(page.locator('[data-project]:visible')).toHaveCount(0);
  await expect(input).toBeInViewport({ ratio: 1 });
});

test('on phones the picture strip swipes sideways and a tap on it opens the row', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'On wide screens the whole row is the summary');
  await page.goto('/projects/');
  const row = page.locator('[data-project]:has([data-project-thumbnail])').first();
  const strip = row.locator('[data-project-thumbnail]');
  expect(await strip.evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(true);
  await strip.scrollIntoViewIfNeeded();
  await strip.click();
  await expect(row.locator('details')).toHaveAttribute('open', '');
});

test('row pictures end whole once seen, also the gallery of an opened row', async ({ page }) => {
  await page.goto('/projects/');
  const row = page.locator('[data-project]:has([data-project-thumbnail])').first();
  const strip = row.locator('[data-project-thumbnail] [data-media]');
  // The first strip pictures start one after another.
  for (const [index, delay] of ['0ms', '80ms', '160ms'].slice(0, await strip.count()).entries()) {
    await expect(strip.nth(index)).toHaveAttribute('style', `--media-delay: ${delay}`);
  }
  // An overflowing strip is start-aligned, so its first picture is on screen at every width.
  const inView = strip.first();
  await inView.scrollIntoViewIfNeeded();
  await expect(inView).toHaveAttribute('data-shown', '');
  await expect(inView.locator('img')).toHaveCSS('mask-image', 'none');

  const gallery = row.locator('.gallery [data-media]');
  await expect(gallery.first()).not.toHaveAttribute('data-loaded');
  await row.locator('summary').click();
  await gallery.first().scrollIntoViewIfNeeded();
  await expect(gallery.first()).toHaveAttribute('data-shown', '');
  await expect(gallery.first().locator('img')).toHaveCSS('mask-image', 'none');
});

test('sticky bars never hide the focused project row', async ({ page, isMobile }) => {
  if (isMobile) await page.setViewportSize({ width: 412, height: 800 });
  for (const [path, bar] of [
    ['/', '[data-all-work]'],
    ['/projects/?q=a', '[data-project-filter]'],
  ] as const) {
    await page.goto(path);
    const links = page.locator('[data-project]:visible h2 a, [data-project]:visible h3 a');
    const count = Math.min(await links.count(), 6);
    expect(count).toBeGreaterThan(1);
    for (let index = 0; index < count; index += 1) {
      await links.nth(index).focus();
      await page.waitForTimeout(100);
      const link = await links.nth(index).boundingBox();
      const cover = await page.locator(bar).boundingBox();
      const hidden =
        link !== null &&
        cover !== null &&
        link.y >= cover.y &&
        link.y + link.height <= cover.y + cover.height;
      expect(hidden, `${path} row ${index}`).toBe(false);
    }
  }
});
