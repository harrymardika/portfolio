import { describe, expect, it } from 'bun:test';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

import { CATEGORY_ICON_NAMES } from '../../src/lib/category-icon-names';
import { CATEGORY_ICONS } from '../../src/lib/category-icons';

const ROOT = join(import.meta.dir, '..', '..');

function astroFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return astroFiles(path);
    return name.endsWith('.astro') ? [path] : [];
  });
}

describe('category icons', () => {
  it('has an 8x8 grid for every category name', () => {
    expect(Object.keys(CATEGORY_ICONS).sort()).toEqual([...CATEGORY_ICON_NAMES].sort());
    for (const name of CATEGORY_ICON_NAMES) {
      const grid = CATEGORY_ICONS[name];
      expect(grid).toHaveLength(8);
      for (const row of grid) {
        expect(row).toMatch(/^[01]{8}$/);
      }
    }
  });

  it('draws every icon with at least one filled cell', () => {
    for (const name of CATEGORY_ICON_NAMES) {
      expect(CATEGORY_ICONS[name].join('')).toContain('1');
    }
  });

  it('gives every icon a different grid', () => {
    const grids = CATEGORY_ICON_NAMES.map((name) => CATEGORY_ICONS[name].join('|'));
    expect(new Set(grids).size).toBe(CATEGORY_ICON_NAMES.length);
  });

  it('is not imported from any client script block in src', () => {
    const scriptBlock = /<script\b[^>]*>([\s\S]*?)<\/script>/g;
    const offenders: string[] = [];
    for (const file of astroFiles(join(ROOT, 'src'))) {
      for (const match of readFileSync(file, 'utf8').matchAll(scriptBlock)) {
        if ((match[1] ?? '').includes('category-icons')) offenders.push(relative(ROOT, file));
      }
    }
    expect(offenders).toEqual([]);
  });
});
