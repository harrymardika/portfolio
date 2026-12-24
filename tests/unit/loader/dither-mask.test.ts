import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import sharp from 'sharp';

import { LEVELS, maskFile, renderMask, TILE } from '../../../scripts/generate-dither-mask';

const ASSETS = join(import.meta.dir, '../../../src/assets/transition');
const CSS = readFileSync(join(import.meta.dir, '../../../src/styles/transitions.css'), 'utf8');

/** Indexes of the opaque cells of an encoded mask. */
async function opaqueCells(png: Buffer): Promise<number[]> {
  const { data, info } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  expect([info.width, info.height]).toEqual([TILE, TILE]);
  return Array.from({ length: TILE * TILE }, (_, i) => i).filter((i) => data[i * info.channels + 3] === 255);
}

describe('dither masks', () => {
  it('gives the same bytes on every run', async () => {
    for (const level of LEVELS) {
      expect((await renderMask(level)).equals(await renderMask(level))).toBe(true);
    }
  });

  it('covers exactly its level and only adds cells as the level rises', async () => {
    let previous: number[] = [];
    for (const level of LEVELS) {
      const cells = await opaqueCells(await renderMask(level));
      expect(cells).toHaveLength(level);
      expect(cells).toEqual(expect.arrayContaining(previous));
      previous = cells;
    }
  });

  it('matches the committed files', async () => {
    for (const level of LEVELS) {
      const committed = readFileSync(join(ASSETS, maskFile(level)));
      expect(await opaqueCells(committed)).toEqual(await opaqueCells(await renderMask(level)));
    }
  });

  it('has every level referenced by the stylesheet', () => {
    for (const level of LEVELS) expect(CSS).toContain(`/transition/${maskFile(level)}`);
  });
});
