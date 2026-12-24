#!/usr/bin/env bun
/**
 * Project pictures (1500×1000 WebP): cover, diagram, and result from
 * content/media/projects/<slug>/visuals.yaml (docs/04-content-guide.md, T17.2). The output is committed.
 * Makes a throwaway build with the /visuals-template/ pages, screenshots each SVG in headless
 * Chromium, and encodes it with sharp. The same input gives the same bytes on the same machine.
 *   bun scripts/generate-project-visuals.ts              every project with a visuals.yaml
 *   bun scripts/generate-project-visuals.ts <slug> ...   only these
 */
import { existsSync } from 'node:fs';
import { rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

import { chromium } from '@playwright/test';
import sharp from 'sharp';

import { CANVAS, VISUAL_KINDS } from '../src/lib/visuals/canvas';
import { readVisuals, visualsPath, visualsSlugs } from '../src/lib/visuals/load';
import { serveBuild } from './lib/static-server';

const ROOT = join(import.meta.dir, '..');
/** Inside node_modules, so no tool scans or publishes it. */
const OUT_DIR = join(ROOT, 'node_modules/.cache/project-visuals');
const MAX_BYTES = 120_000;

const available = visualsSlugs(ROOT);
const requested = process.argv.slice(2);
const slugs = requested.length > 0 ? requested : available;
const unknown = slugs.filter((slug) => !available.includes(slug));
if (unknown.length > 0) {
  console.error(`Visuals: no visuals.yaml for ${unknown.join(', ')}`);
  process.exit(1);
}
// Fail on a bad file before spending time on the build. Kinds the file leaves out have a real picture.
const kinds = new Map(
  available.map((slug) => {
    const visuals = readVisuals(ROOT, slug);
    return [slug, VISUAL_KINDS.filter((kind) => visuals[kind])] as const;
  }),
);
const kindsOf = (slug: string) => kinds.get(slug) ?? [];

const target = (slug: string, kind: string) => join(dirname(visualsPath(ROOT, slug)), `${kind}.webp`);

// A case study may already list pictures that do not exist yet, and the build checks that they do:
// stand-ins fill the gap, and whatever this run does not overwrite is removed again.
const standIns = new Set<string>();
const standIn = await sharp({ create: { width: 3, height: 2, channels: 3, background: 'black' } })
  .webp()
  .toBuffer();
for (const path of available.flatMap((slug) => kindsOf(slug).map((kind) => target(slug, kind)))) {
  if (existsSync(path)) continue;
  await writeFile(path, standIn);
  standIns.add(path);
}

let failed = false;
try {
  const build = Bun.spawn(['bun', 'run', 'astro', 'build'], {
    cwd: ROOT,
    env: { ...process.env, VISUALS_TEMPLATE: '1', BUILD_OUT_DIR: OUT_DIR },
    stdout: 'ignore',
    stderr: 'inherit',
  });
  if ((await build.exited) !== 0) throw new Error('Visuals: astro build failed');

  const server = serveBuild(OUT_DIR);
  const browser = await chromium.launch({ args: ['--font-render-hinting=none', '--disable-gpu'] });
  try {
    // Tall enough for all pictures: scrolling between them left strips of the dot grid unpainted.
    const page = await browser.newPage({
      viewport: { width: CANVAS.width, height: CANVAS.height * VISUAL_KINDS.length },
      reducedMotion: 'reduce',
    });
    for (const slug of slugs) {
      const url = new URL(`/visuals-template/${slug}/`, server.url).href;
      const response = await page.goto(url, { waitUntil: 'networkidle' });
      if (response?.status() !== 200) throw new Error(`${url} returned ${response?.status()}`);
      await page.evaluate(() => document.fonts.ready);
      for (const kind of kindsOf(slug)) {
        const png = await page.locator(`[data-visual="${kind}"]`).screenshot();
        const webp = await sharp(png).webp({ quality: 88, effort: 6, smartSubsample: true }).toBuffer();
        await writeFile(target(slug, kind), webp);
        standIns.delete(target(slug, kind));
        failed ||= webp.length > MAX_BYTES;
        console.log(`Visuals: ${slug}/${kind}.webp ${Math.round(webp.length / 1024)} KB`);
        if (webp.length > MAX_BYTES) console.error(`Visuals: ${slug}/${kind}.webp is over the size budget`);
      }
    }
  } finally {
    await browser.close();
    await server.stop(true);
  }
} finally {
  await Promise.all([...standIns].map((path) => rm(path)));
  await rm(OUT_DIR, { recursive: true, force: true });
}
if (failed) process.exit(1);
