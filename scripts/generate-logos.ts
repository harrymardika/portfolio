#!/usr/bin/env bun
/**
 * Organisation logos (docs/14-v2.2-motion-visuals.md, T21.6): white pixels plus alpha in
 * content/media/logos/<org-id>.webp. The page uses them as CSS masks, so only the alpha matters.
 * The output is committed; the raw downloads are not.
 *
 *   bun scripts/generate-logos.ts [raw-dir]
 *
 * raw-dir defaults to <system temp>/portfolio-logos-raw and holds, each from the owner's own site:
 *   gunadarma/logoug-1-1.png  https://www.gunadarma.ac.id/wp-content/uploads/2024/03/logoug-1-1.png
 *   mtg/logoputih.png         https://mtg.co.id/assets_homepage/images/logoputih.png
 *   xlsmart/logo-white.png    https://www.xlsmart.co.id/id/tentang-xlsmart/media, the media kit's "FA LOGO (RGB)/
 *                             Primary Logo Configuration/72ppi/Logogram XLSMART - Tertiary_1.png"
 *   idcamp/logo.png           https://idcamp.ioh.co.id/ (the logo in the header)
 *   decklify/home.html        https://decklify.id/ (the header mark is an inline SVG)
 *
 * Check the owner's terms before adding one (docs/14-v2.2-motion-visuals.md §2).
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import sharp from 'sharp';

const RAW_DIR = process.argv[2] ?? join(tmpdir(), 'portfolio-logos-raw');
const OUT_DIR = join(import.meta.dir, '..', 'content', 'media', 'logos');
const MAX_HEIGHT = 128;
const MAX_BYTES = 8 * 1024;
/** Alpha below this is treated as empty when trimming. */
const EMPTY = 8;

interface Mask {
  alpha: Uint8Array;
  width: number;
  height: number;
}

async function rgba(input: Buffer): Promise<{ data: Buffer; width: number; height: number }> {
  const { data, info } = await sharp(input)
    .toColourspace('srgb')
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height };
}

/** `pick` turns one RGBA pixel into the alpha of the mask. */
async function mask(
  input: Buffer,
  pick: (r: number, g: number, b: number, a: number) => number,
): Promise<Mask> {
  const { data, width, height } = await rgba(input);
  const alpha = new Uint8Array(width * height);
  for (let i = 0; i < alpha.length; i++) {
    const [r = 0, g = 0, b = 0, a = 0] = data.subarray(i * 4, i * 4 + 4);
    alpha[i] = pick(r, g, b, a);
  }
  return { alpha, width, height };
}

const fromAlpha = (_r: number, _g: number, _b: number, a: number): number => a;

/**
 * For a coloured logo on white: dark ink is solid and white areas are holes, so the emblem does not
 * turn into a block. The gain makes mid tones (the purple disc) solid and leaves the flame lighter.
 */
const fromInk = (r: number, g: number, b: number, a: number): number => {
  const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return Math.round(a * Math.min(1, (1 - luminance) * 1.5));
};

function bounds({ alpha, width, height }: Mask): {
  left: number;
  top: number;
  width: number;
  height: number;
} {
  let [left, top, right, bottom] = [width, height, -1, -1];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if ((alpha[y * width + x] ?? 0) < EMPTY) continue;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = y;
    }
  }
  if (right < 0) throw new Error('Logo source is empty after processing');
  return { left, top, width: right - left + 1, height: bottom - top + 1 };
}

async function save(id: string, source: Mask): Promise<void> {
  const box = bounds(source);
  const { data, info } = await sharp(source.alpha, {
    raw: { width: source.width, height: source.height, channels: 1 },
  })
    .extract(box)
    .resize({ height: Math.min(box.height, MAX_HEIGHT) })
    .toColourspace('b-w')
    .raw()
    .toBuffer({ resolveWithObject: true });
  const pixels = Buffer.alloc(info.width * info.height * 4, 255);
  for (let i = 0; i < info.width * info.height; i++) pixels[i * 4 + 3] = data[i * info.channels] ?? 0;
  // Step the alpha quality down until the file fits; a wide wordmark needs more steps.
  let webp = Buffer.alloc(0);
  for (const alphaQuality of [90, 80, 70, 60, 50]) {
    webp = await sharp(pixels, { raw: { width: info.width, height: info.height, channels: 4 } })
      .webp({ quality: 90, alphaQuality, effort: 6 })
      .toBuffer();
    if (webp.length <= MAX_BYTES) break;
  }
  if (webp.length > MAX_BYTES) throw new Error(`${id}: ${webp.length} bytes, more than ${MAX_BYTES}`);
  await writeFile(join(OUT_DIR, `${id}.webp`), webp);
  console.log(`${id}.webp  ${info.width}x${info.height}  ${webp.length} bytes`);
}

/**
 * The Decklify mark as its own header draws it: the three slides are separated by a stroke in the
 * page colour (`.cut`, painted under the fill). In a mask that stroke has to be a hole.
 */
async function decklify(): Promise<Mask> {
  const html = await readFile(join(RAW_DIR, 'decklify', 'home.html'), 'utf8');
  const svg = /<svg class="mark[^"]*" viewBox="0 0 41 32"[^>]*>(.*?)<\/svg>/s.exec(html)?.[1];
  const cut = svg && /<g class="cut[^"]*"[^>]*>(.*?)<\/g>/s.exec(svg);
  if (!svg || !cut) throw new Error('decklify: header mark not found, the site markup changed');

  const slides = [...(cut[1] ?? '').matchAll(/ d="([^"]+)"/g)].map((m) => m[1] ?? '');
  const details = [...svg.slice(cut.index + cut[0].length).matchAll(/ d="([^"]+)"/g)].map((m) => m[1] ?? '');
  const [width, height] = [41 * 16, 32 * 16];
  const layer = (body: string): Buffer =>
    Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 41 32">${body}</svg>`,
    );

  const layers = slides.flatMap((d) => [
    {
      input: layer(`<path d="${d}" fill="none" stroke="#fff" stroke-width="1" stroke-linejoin="round"/>`),
      blend: 'dest-out' as const,
    },
    { input: layer(`<path d="${d}" fill="#fff"/>`), blend: 'over' as const },
  ]);
  layers.push({
    input: layer(details.map((d) => `<path d="${d}" fill="#fff"/>`).join('')),
    blend: 'over' as const,
  });
  const image = await sharp(layer('')).composite(layers).png().toBuffer();
  return mask(image, fromAlpha);
}

await mkdir(OUT_DIR, { recursive: true });
await save(
  'universitas-gunadarma',
  await mask(await readFile(join(RAW_DIR, 'gunadarma', 'logoug-1-1.png')), fromInk),
);
await save(
  'mitra-teknologi-gemilang',
  await mask(await readFile(join(RAW_DIR, 'mtg', 'logoputih.png')), fromAlpha),
);
await save('xlsmart', await mask(await readFile(join(RAW_DIR, 'xlsmart', 'logo-white.png')), fromAlpha));
await save('idcamp', await mask(await readFile(join(RAW_DIR, 'idcamp', 'logo.png')), fromAlpha));
await save('decklify', await decklify());
