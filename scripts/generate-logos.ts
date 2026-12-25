#!/usr/bin/env bun
/**
 * Organisation logos (docs/14-v2.2-motion-visuals.md, T21.6; docs/15-v2.3-scroll-loader-logos.md, T22.4):
 * white pixels plus alpha in content/media/logos/<org-id>.webp. The page uses them as CSS masks, so only
 * the alpha matters. The output is committed; the raw files are not.
 *
 *   bun scripts/generate-logos.ts [--raw dir] [--owner dir] [id...]
 *
 * With no id, every logo whose raw file is present is rebuilt and the others are skipped. A named id must
 * have its raw file.
 *
 * --raw (default <system temp>/portfolio-logos-raw) holds downloads, each from the owner's own site:
 *   gunadarma/logoug-1-1.png  https://www.gunadarma.ac.id/wp-content/uploads/2024/03/logoug-1-1.png
 *   mtg/logoputih.png         https://mtg.co.id/assets_homepage/images/logoputih.png
 *   xlsmart/logo-white.png    https://www.xlsmart.co.id/id/tentang-xlsmart/media, the media kit's "FA LOGO (RGB)/
 *                             Primary Logo Configuration/72ppi/Logogram XLSMART - Tertiary_1.png"
 *   idcamp/logo.png           https://idcamp.ioh.co.id/ (the logo in the header)
 *   decklify/home.html        https://decklify.id/ (the header mark is an inline SVG)
 *
 * --owner (default ~/Downloads) holds the files the site owner supplied, under the names in SOURCES. The
 * crop and mask rules below are measured on those exact files.
 *
 * Check the owner's terms before adding one (docs/14-v2.2-motion-visuals.md §2).
 */
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseArgs } from 'node:util';

import sharp from 'sharp';

const { values: options, positionals: wanted } = parseArgs({
  options: { raw: { type: 'string' }, owner: { type: 'string' } },
  allowPositionals: true,
});
const RAW_DIR = options.raw ?? join(tmpdir(), 'portfolio-logos-raw');
const OWNER_DIR = options.owner ?? join(homedir(), 'Downloads');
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

/** `pick` turns one RGBA pixel (at x, y) into the alpha of the mask. */
async function mask(
  input: Buffer,
  pick: (r: number, g: number, b: number, a: number, x: number, y: number) => number,
): Promise<Mask> {
  const { data, width, height } = await rgba(input);
  const alpha = new Uint8Array(width * height);
  for (let i = 0; i < alpha.length; i++) {
    const [r = 0, g = 0, b = 0, a = 0] = data.subarray(i * 4, i * 4 + 4);
    alpha[i] = pick(r, g, b, a, i % width, Math.floor(i / width));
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

/** 0 up to `low`, 255 from `high`, linear between: drops background noise and keeps soft edges. */
const ramp = (value: number, low: number, high: number): number =>
  Math.round(255 * Math.min(1, Math.max(0, (value - low) / (high - low))));

const luma = (r: number, g: number, b: number): number => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;

/**
 * Google Student Ambassador: the mark only (cap and star, on black). The three lines of lettering under it
 * cannot be read at 40 px, so the page writes the name beside the mark instead.
 */
async function studentAmbassador(input: Buffer): Promise<Mask> {
  const top = await sharp(input).extract({ left: 0, top: 0, width: 436, height: 190 }).png().toBuffer();
  return mask(top, (r, g, b) => ramp(Math.max(r, g, b), 40, 170));
}

/**
 * Coding Camp (dark ink and a red label on white). The handwritten slogan and its red X are cut off: they
 * are unreadable at logo size. The white lettering in the red label becomes holes.
 */
const codingCamp = (input: Buffer): Promise<Mask> =>
  mask(input, (r, g, b, _a, x, y) => {
    const slogan = y > 166 || (x >= 170 && y > 150);
    const cross = x > 600 && y > 130 && r - g > 40;
    return slogan || cross ? 0 : ramp(1 - luma(r, g, b), 0.1, 0.55);
  });

/**
 * GDG (on a slightly noisy white). In the mark only saturated pixels stay, so the black outline becomes the
 * gap between its four segments; in the lettering both the black and the grey line are solid.
 */
const developerGroup = (input: Buffer): Promise<Mask> =>
  mask(input, (r, g, b, _a, x) =>
    x < 505 ? ramp(Math.max(r, g, b) - Math.min(r, g, b), 40, 100) : ramp(1 - luma(r, g, b), 0.12, 0.45),
  );

/**
 * LePKom. Its "P" is a nearly transparent white face with a green eye, which would leave only the P's edge in
 * a mask. So inside the P the two are swapped: the face is solid and the eye's ring is a hole.
 */
const lepkom = (input: Buffer): Promise<Mask> =>
  mask(input, (r, g, b, a, x, y) => {
    if (x < 318 || x > 480 || y < 106 || y > 318) return a;
    if (g > r + 20 && g > b) return 255 - a;
    // Face pixels are white and faint; opaque white does not occur in the file.
    return r > 150 && g > 150 && b > 150 && a > 8 ? 255 : a;
  });

/** The Green Leadership Indonesia seal (JPEG on white): every green is solid, every white is a hole. */
const seal = (input: Buffer): Promise<Mask> => mask(input, (r, g, b) => ramp(1 - luma(r, g, b), 0.1, 0.32));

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

async function encode(
  source: Mask,
  height: number,
): Promise<{ webp: Buffer; width: number; height: number }> {
  const box = bounds(source);
  const { data, info } = await sharp(source.alpha, {
    raw: { width: source.width, height: source.height, channels: 1 },
  })
    .extract(box)
    .resize({ height: Math.min(box.height, height) })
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
  return { webp, width: info.width, height: info.height };
}

async function save(id: string, source: Mask): Promise<void> {
  let image = await encode(source, MAX_HEIGHT);
  // A very wide wordmark still too big at full height: 96 px is still more than twice the size it is shown at.
  if (image.webp.length > MAX_BYTES) image = await encode(source, 96);
  const { webp, width, height } = image;
  if (webp.length > MAX_BYTES) throw new Error(`${id}: ${webp.length} bytes, more than ${MAX_BYTES}`);
  await writeFile(join(OUT_DIR, `${id}.webp`), webp);
  console.log(`${id}.webp  ${width}x${height}  ${webp.length} bytes`);
}

/**
 * The Decklify mark as its own header draws it: the three slides are separated by a stroke in the
 * page colour (`.cut`, painted under the fill). In a mask that stroke has to be a hole.
 */
async function decklify(input: Buffer): Promise<Mask> {
  const html = input.toString('utf8');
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

interface Source {
  /** The raw file the mask is built from. */
  file: string;
  build: (input: Buffer) => Promise<Mask>;
}

const raw = (...path: string[]): string => join(RAW_DIR, ...path);
const owned = (name: string): string => join(OWNER_DIR, name);

const SOURCES: Record<string, Source> = {
  'universitas-gunadarma': {
    file: raw('gunadarma', 'logoug-1-1.png'),
    build: (input) => mask(input, fromInk),
  },
  'mitra-teknologi-gemilang': { file: raw('mtg', 'logoputih.png'), build: (input) => mask(input, fromAlpha) },
  xlsmart: { file: raw('xlsmart', 'logo-white.png'), build: (input) => mask(input, fromAlpha) },
  idcamp: { file: raw('idcamp', 'logo.png'), build: (input) => mask(input, fromAlpha) },
  decklify: { file: raw('decklify', 'home.html'), build: decklify },
  google: { file: owned('Google__G__logo.svg.webp'), build: (input) => mask(input, fromAlpha) },
  'google-student-ambassador': { file: owned('google student ambassador.png'), build: studentAmbassador },
  'gdgoc-gunadarma': { file: owned('gdgoc.png'), build: developerGroup },
  'lepkom-gunadarma': { file: owned('logo-lepkom.png'), build: lepkom },
  'dbs-coding-camp': { file: owned('dbs coding camp.png'), build: codingCamp },
  'green-leadership-indonesia': { file: owned('gli.jpg'), build: seal },
};

const unknown = wanted.filter((id) => !(id in SOURCES));
if (unknown.length > 0) throw new Error(`Unknown logo id: ${unknown.join(', ')}`);

await mkdir(OUT_DIR, { recursive: true });
for (const [id, { file, build }] of Object.entries(SOURCES)) {
  if (wanted.length > 0 && !wanted.includes(id)) continue;
  if (wanted.length === 0 && !existsSync(file)) {
    console.log(`${id}: skipped, no ${file}`);
    continue;
  }
  await save(id, await build(await readFile(file)));
}
