/** Reads and validates the visuals.yaml files. Node only: used by the template page and the script. */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { load } from 'js-yaml';

import { type Visuals, visualsSchema } from './schema';

const DIR = join('content', 'media', 'projects');

export const visualsPath = (root: string, slug: string): string => join(root, DIR, slug, 'visuals.yaml');

/** Slugs of the projects that have a visuals.yaml, sorted. */
export function visualsSlugs(root: string): string[] {
  return readdirSync(join(root, DIR), { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && existsSync(visualsPath(root, entry.name)))
    .map((entry) => entry.name)
    .sort();
}

export function readVisuals(root: string, slug: string): Visuals {
  const path = visualsPath(root, slug);
  const parsed = visualsSchema.safeParse(load(readFileSync(path, 'utf8')));
  if (!parsed.success) {
    const issues = parsed.error.issues.map((issue) => `  ${issue.path.join('.')}: ${issue.message}`);
    throw new Error(`Invalid ${path}\n${issues.join('\n')}`);
  }
  return parsed.data;
}
