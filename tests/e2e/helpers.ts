/**
 * Shared e2e helpers.
 */
import { test as base, type Page } from '@playwright/test';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { parseFrontmatter } from '../../src/lib/content/frontmatter';
import { compareProjects, isPublished } from '../../src/lib/content/projects';
import {
  cvVariantSchema,
  projectSchema,
  type CvVariant,
  type Project,
} from '../../src/lib/content/schemas/entities';
import { parseYamlList } from '../../src/lib/content/yaml';
import { LOADER_STORAGE_KEY } from '../../src/lib/loader/config';

export { expect } from '@playwright/test';

/**
 * The shared `test`. The intro loader (T19.3) covers a first visit for about five seconds, so every
 * test starts with the loader already seen, unless it sets `introLoader: true` (`test.use`). The
 * loader is still tested where it matters: its own spec and the first-visit smoke test.
 */
export const test = base.extend<{ introLoader: boolean; skipIntroFixture: undefined }>({
  introLoader: [false, { option: true }],
  skipIntroFixture: [
    async ({ page, introLoader }, use) => {
      if (!introLoader) await skipIntro(page);
      await use(undefined);
    },
    { auto: true },
  ],
});

/**
 * Marks the intro loader as seen in this tab before any script of the page runs. Pages made with
 * `browser.newPage()` or `context.newPage()` skip the fixture, so they call this themselves.
 */
export async function skipIntro(page: Page): Promise<void> {
  await page.addInitScript((key: string) => {
    try {
      sessionStorage.setItem(key, '1');
    } catch {
      // Storage is blocked: the loader then shows, as it would for a visitor.
    }
  }, LOADER_STORAGE_KEY);
}

/**
 * The published case studies in the order the site shows them, read from content/projects/ with the
 * site's own rules. Tests derive expectations from this, so publishing a new case study (for example
 * by merging an AI draft, ADR 0013) never breaks the deploy. `translated`: has an Indonesian body (T9.3).
 */
export function publishedCaseStudies(): {
  slug: string;
  title: string;
  featured: boolean;
  translated: boolean;
  images: Project['images'];
}[] {
  const dir = join(import.meta.dirname, '..', '..', 'content', 'projects');
  return readdirSync(dir)
    .filter((name) => name.endsWith('.md'))
    .map((name) => ({
      slug: name.replace(/\.md$/, ''),
      data: projectSchema.parse(parseFrontmatter(readFileSync(join(dir, name), 'utf8')).data),
      translated: existsSync(join(dir, 'id', name)),
    }))
    .filter(({ data }) => isPublished(data))
    .sort((a, b) => compareProjects(a.data, b.data))
    .map(({ slug, data: { title, featured, images }, translated }) => ({
      slug,
      title,
      featured,
      translated,
      images,
    }));
}

/** The CV variants (T10), read from content/cv-variants.yaml so new variants are tested automatically. */
export function cvVariants(): CvVariant[] {
  const file = join(import.meta.dirname, '..', '..', 'content', 'cv-variants.yaml');
  return parseYamlList(readFileSync(file, 'utf8'), 'variants', { withPosition: true, mayBeEmpty: true }).map(
    (entry) => cvVariantSchema.parse(entry),
  );
}

/**
 * Pin the site theme before the page loads. The theme ignores the OS preference since D28 (dark by
 * default), so `emulateMedia({ colorScheme })` no longer switches it; the stored choice does.
 */
export async function setTheme(page: Page, theme: 'light' | 'dark'): Promise<void> {
  await page.addInitScript((value) => localStorage.setItem('theme', value), theme);
}
