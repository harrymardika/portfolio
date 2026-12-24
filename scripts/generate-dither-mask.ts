#!/usr/bin/env bun
/**
 * Ordered-dither alpha masks for the page transition (T19.3, src/styles/transitions.css). Each file is
 * one 4x4 Bayer tile, one image pixel per dither cell; the CSS scales it up with `mask-size` and
 * `image-rendering: pixelated`. The output is committed; Vite inlines it as a data: URI.
 *   bun scripts/generate-dither-mask.ts
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import sharp from 'sharp';

export const TILE = 4;
/** Opaque cells out of 16. Empty and full need no image. */
export const LEVELS = [2, 4, 6, 8, 10, 12, 14] as const;

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/** RGBA pixels of one tile: opaque where the Bayer threshold is below `level`, clear elsewhere. */
export function ditherPixels(level: number): Buffer {
  const pixels = Buffer.alloc(TILE * TILE * 4);
  BAYER.forEach((threshold, index) => {
    if (threshold < level) pixels[index * 4 + 3] = 255;
  });
  return pixels;
}

export function renderMask(level: number): Promise<Buffer> {
  return sharp(ditherPixels(level), { raw: { width: TILE, height: TILE, channels: 4 } })
    .png({ compressionLevel: 9 })
    .toBuffer();
}

export const maskFile = (level: number): string => `dither-${level}.png`;

if (import.meta.main) {
  const dir = join(import.meta.dir, '..', 'src/assets/transition');
  await mkdir(dir, { recursive: true });
  for (const level of LEVELS) await writeFile(join(dir, maskFile(level)), await renderMask(level));
  console.log(`Dither masks: ${LEVELS.length} files → ${dir}`);
}
