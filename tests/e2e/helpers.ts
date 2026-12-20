/**
 * Shared e2e helpers.
 */
import type { Page } from '@playwright/test';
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
