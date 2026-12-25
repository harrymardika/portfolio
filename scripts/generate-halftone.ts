#!/usr/bin/env bun
/**
 * Halftone data of the home hero (docs/13-v2-fidelity.md, T19.5): one small map per source picture,
 * a manifest, and static dot images of the photo. Sources and tuning are in
 * src/lib/halftone/sources.ts. The output is committed; the same input gives the same bytes.
 *   bun scripts/generate-halftone.ts
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import sharp from 'sharp';

import { dotLevel, type HalftoneMap, MAX_DOT, type Theme, type Tone } from '../src/lib/halftone/level';
import {
  type HalftoneSource,
  HALFTONE_SOURCES,
  HALFTONE_STILLS,
  INK_SETTINGS,
  PHOTO_SETTINGS,
  type StillSpec,
} from '../src/lib/halftone/sources';
import { inkMap, keyBackground, photoMap, placeMap, type RgbImage, type Size } from './lib/halftone-image';

const ROOT = join(import.meta.dir, '..');
export const OUT_DIR = join(ROOT, 'src/assets/halftone');
const THEMES: readonly Theme[] = ['dark', 'light'];

/** Alpha of one round dot in a square tile, 4×4 samples per pixel. */
function dotTile(cell: number, radius: number, offsetX: number, offsetY: number, x: number, y: number) {
  let hits = 0;
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 4; i++) {
      const dx = x + (i + 0.5) / 4 - offsetX - cell / 2;
      const dy = y + (j + 0.5) / 4 - offsetY - cell / 2;
      if (dx * dx + dy * dy <= radius * radius) hits++;
    }
  return Math.round((hits / 16) * 255);
}

/** The map drawn as dots on a transparent `size` picture: one alpha byte per pixel. */
export function dotAlpha(map: HalftoneMap, theme: Theme, size: Size): Uint8Array {
  const out = new Uint8Array(size.width * size.height);
  const cell = size.width / map.width;
  map.data.forEach((value, index) => {
    const radius = (dotLevel(value, map.tone, theme) * MAX_DOT * cell) / 2;
    if (radius <= 0) return;
    const left = (index % map.width) * cell;
    const top = Math.floor(index / map.width) * cell;
    for (let y = Math.floor(top); y < Math.min(Math.ceil(top + cell), size.height); y++)
      for (let x = Math.floor(left); x < Math.min(Math.ceil(left + cell), size.width); x++) {
        const at = y * size.width + x;
        out[at] = Math.min(255, (out[at] ?? 0) + dotTile(cell, radius, left, top, x, y));
      }
  });
  return out;
}

/** `--fg` of a theme, read from the text of src/styles/tokens.css. */
export function tokenFg(css: string, theme: Theme): [number, number, number] {
  const selector = theme === 'dark' ? ':root {' : ":root[data-theme='light'] {";
  const block = css.split(selector)[1]?.split('}')[0];
  const hex = block?.match(/--fg:\s*#([\da-f]{6})\s*;/i)?.[1];
  if (!hex) throw new Error(`Halftone: no six-digit --fg in the ${theme} block of tokens.css`);
  const n = Number.parseInt(hex, 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
}

async function load(path: string): Promise<RgbImage> {
  const { data, info } = await sharp(join(ROOT, path))
    .flatten()
    .toColourspace('srgb')
    .raw()
    .toBuffer({ resolveWithObject: true });
  return { width: info.width, height: info.height, data };
}

const mapPng = (data: Uint8Array, width: number, height: number) =>
  sharp(data, { raw: { width, height, channels: 1 } })
    .toColourspace('b-w')
    .png({ compressionLevel: 9, adaptiveFiltering: false })
    .toBuffer();

function sourceMap(image: RgbImage, mask: Uint8Array, source: HalftoneSource): Uint8Array {
  return source.tone === 'photo'
    ? photoMap(image, mask, source.crop, source, PHOTO_SETTINGS)
    : inkMap(image, source.crop, source, { ...INK_SETTINGS, clearAbove: source.clearAbove ?? 0 });
}

/** The cells of one still: the cropped photo at full height, placed around `spec.centre`. */
function stillMap(photo: RgbImage, mask: Uint8Array, spec: StillSpec) {
  const width = Math.round(spec.width / spec.cell);
  const height = Math.round((spec.height * width) / spec.width);
  const aspect = (spec.crop.width * photo.width) / (spec.crop.height * photo.height);
  const figure = { width: Math.min(width, Math.round(height * aspect)), height };
  const left = Math.min(
    width - figure.width,
    Math.max(0, Math.round(width * spec.centre - figure.width / 2)),
  );
  const cells = photoMap(photo, mask, spec.crop, figure, PHOTO_SETTINGS);
  const tone: Tone = 'photo';
  return { width, height, tone, data: placeMap(cells, figure, width, left) };
}

async function stills(photo: RgbImage, mask: Uint8Array): Promise<[string, Buffer][]> {
  const css = await readFile(join(ROOT, 'src/styles/tokens.css'), 'utf8');
  const out: [string, Buffer][] = [];
  for (const [variant, spec] of Object.entries(HALFTONE_STILLS)) {
    const map = stillMap(photo, mask, spec);
    for (const theme of THEMES) {
      const [r, g, b] = tokenFg(css, theme);
      for (const scale of spec.scales) {
        const size = { width: spec.width * scale, height: spec.height * scale };
        const alpha = dotAlpha(map, theme, size);
        const rgba = Buffer.alloc(alpha.length * 4);
        alpha.forEach((a, i) => rgba.set(a > 0 ? [r, g, b, a] : [0, 0, 0, 0], i * 4));
        const webp = await sharp(rgba, { raw: { ...size, channels: 4 } })
          .webp({ lossless: true, effort: 6 })
          .toBuffer();
        out.push([`profile-${variant}-${theme}${scale === 2 ? '@2x' : ''}.webp`, webp]);
      }
    }
  }
  return out;
}

/** Every output file, by name, without writing anything. */
export async function renderOutputs(): Promise<Map<string, Buffer>> {
  const files = new Map<string, Buffer>();
  const [first] = HALFTONE_SOURCES;
  const photo = await load(first.path);
  const mask = keyBackground(photo, PHOTO_SETTINGS.keyTolerance, PHOTO_SETTINGS.keyErode);
  for (const source of HALFTONE_SOURCES) {
    const image = source.id === first.id ? photo : await load(source.path);
    const map = sourceMap(image, mask, source);
    files.set(`${source.id}.map.png`, await mapPng(map, source.width, source.height));
  }
  const manifest = {
    frames: HALFTONE_SOURCES.map(({ id, tone, width, height }) => ({ id, tone, width, height })),
    stills: Object.fromEntries(
      Object.entries(HALFTONE_STILLS).map(([id, { width, height }]) => [id, { width, height }]),
    ),
  };
  files.set('manifest.json', Buffer.from(`${JSON.stringify(manifest, null, 2)}\n`));
  for (const [name, bytes] of await stills(photo, mask)) files.set(name, bytes);
  // The fixed backdrop behind "What I do" (T21.3). Not in the manifest: the hero plays all of its frames.
  const wide = stillMap(photo, mask, HALFTONE_STILLS.wide);
  files.set('profile-wide.map.png', await mapPng(wide.data, wide.width, wide.height));
  return files;
}

if (import.meta.main) {
  await mkdir(OUT_DIR, { recursive: true });
  for (const [name, bytes] of await renderOutputs()) {
    await writeFile(join(OUT_DIR, name), bytes);
    console.log(`Halftone: ${name} ${bytes.length} bytes`);
  }
}
