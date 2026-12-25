import { describe, expect, it } from 'bun:test';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import sharp from 'sharp';

import { OUT_DIR, renderOutputs, tokenFg } from '../../../scripts/generate-halftone';
import {
  inkMap,
  keyBackground,
  photoMap,
  quantise,
  type RgbImage,
} from '../../../scripts/lib/halftone-image';
import manifest from '../../../src/assets/halftone/manifest.json';
import { HALFTONE_SOURCES, PHOTO_SETTINGS } from '../../../src/lib/halftone/sources';

const BLUE = [32, 72, 133] as const;
const FULL = { x: 0, y: 0, width: 1, height: 1 };

/** A 40×40 picture of one colour with rectangles painted on it. */
function picture(
  background: readonly number[],
  rects: readonly { x: number; y: number; w: number; h: number; rgb: readonly number[] }[],
): RgbImage {
  const data = new Uint8Array(40 * 40 * 3);
  for (let p = 0; p < 1600; p++) data.set(background, p * 3);
  for (const { x, y, w, h, rgb } of rects)
    for (let row = y; row < y + h; row++)
      for (let col = x; col < x + w; col++) data.set(rgb, (row * 40 + col) * 3);
  return { width: 40, height: 40, data };
}

/** A black figure standing on the bottom edge, with a patch of background colour inside it. */
const figure = picture(BLUE, [
  { x: 10, y: 10, w: 20, h: 30, rgb: [0, 0, 0] },
  { x: 18, y: 25, w: 4, h: 15, rgb: BLUE },
]);

describe('halftone image maths', () => {
  it('clears the background and keeps the figure, including what the border cannot reach', () => {
    const mask = keyBackground(figure, 28, 1);
    expect(mask[0]).toBe(0);
    expect(mask[20 * 40 + 20]).toBe(1);
    // Background colour that only touches the bottom edge belongs to the figure.
    expect(mask[35 * 40 + 20]).toBe(1);
  });

  it('gives every figure cell a value, even pure black, and 0 outside', () => {
    const map = photoMap(
      figure,
      keyBackground(figure, 28, 0),
      FULL,
      { width: 10, height: 10 },
      PHOTO_SETTINGS,
    );
    expect(map[0]).toBe(0);
    expect(map[4 * 10 + 3]).toBeGreaterThan(0);
  });

  it('never quantises a positive value to 0', () => {
    expect(quantise(0)).toBe(0);
    expect(quantise(0.0001)).toBe(17);
    expect(quantise(1)).toBe(255);
    expect(quantise(2)).toBe(255);
  });

  it('turns a faint pattern into background and content into ink', () => {
    const cover = picture(
      [28, 30, 30],
      [
        { x: 4, y: 4, w: 2, h: 2, rgb: [45, 47, 47] },
        { x: 20, y: 20, w: 10, h: 10, rgb: [249, 244, 235] },
      ],
    );
    const settings = { threshold: 0.14, gamma: 0.65 };
    const map = inkMap(cover, FULL, { width: 4, height: 4 }, settings);
    expect(map[0]).toBe(0);
    expect(map[2 * 4 + 2]).toBe(255);
  });

  it('reads --fg of both themes and fails clearly without it', () => {
    const css = ":root {\n --fg: #010203;\n}\n:root[data-theme='light'] {\n --fg: #a0b0c0;\n}";
    expect(tokenFg(css, 'dark')).toEqual([1, 2, 3]);
    expect(tokenFg(css, 'light')).toEqual([160, 176, 192]);
    expect(() => tokenFg('', 'dark')).toThrow('--fg');
  });
});

describe('committed halftone outputs', () => {
  it('match the manifest: one grayscale channel at the listed size, within 12 KB', async () => {
    expect(manifest.frames.map((frame) => frame.id)).toEqual(HALFTONE_SOURCES.map(({ id }) => id));
    for (const frame of manifest.frames) {
      const bytes = await readFile(join(OUT_DIR, `${frame.id}.map.png`));
      const info = await sharp(bytes).metadata();
      expect([info.width, info.height, info.channels]).toEqual([frame.width, frame.height, 1]);
      expect(bytes.length).toBeLessThanOrEqual(12 * 1024);
    }
  });

  it('keeps the upper corners of the portrait empty and the middle filled', async () => {
    const { data, info } = await sharp(join(OUT_DIR, 'profile.map.png'))
      .extractChannel(0)
      .raw()
      .toBuffer({ resolveWithObject: true });
    // The lower corners hold the shoulders.
    expect(data[0]).toBe(0);
    expect(data[info.width - 1]).toBe(0);
    expect(data[(info.height >> 1) * info.width + (info.width >> 1)]).toBeGreaterThan(0);
  });

  it('writes the backdrop map beside the hero frames, not among them', async () => {
    expect(manifest.frames.map((frame) => frame.id)).toEqual(['profile', 'aksara', 'stocks']);
    const bytes = await readFile(join(OUT_DIR, 'profile-wide.map.png'));
    const info = await sharp(bytes).metadata();
    expect([info.width, info.height, info.channels]).toEqual([240, 120, 1]);
    expect(bytes.length).toBeLessThanOrEqual(12 * 1024);
  });

  it('keeps each still within its size budget', async () => {
    for (const variant of ['hero', 'panel', 'wide']) {
      for (const theme of ['dark', 'light']) {
        const bytes = await readFile(join(OUT_DIR, `profile-${variant}-${theme}.webp`));
        expect(bytes.length).toBeLessThanOrEqual(70 * 1024);
      }
    }
  });

  it('is what the generator renders now, so a second run changes nothing', async () => {
    const outputs = await renderOutputs();
    for (const [name, bytes] of outputs) expect(bytes.equals(await readFile(join(OUT_DIR, name)))).toBe(true);
  }, 30_000);
});
