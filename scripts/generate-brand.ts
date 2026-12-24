#!/usr/bin/env bun
/**
 * Site icons from the logo grid (src/lib/brand/logo.ts, docs/03-design-system.md): favicon.svg,
 * favicon-32.png, and apple-touch-icon.png in public/. The output is committed; run again after a change.
 *   bun run brand
 */
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import sharp from 'sharp';

import { gridPath, LOGO_GRID, LOGO_SIZE } from '../src/lib/brand/logo';

const PUBLIC_DIR = join(import.meta.dir, '..', 'public');
/** Icons live outside the page, so they cannot read tokens.css: these mirror --bg and --fg (dark). */
const CHARCOAL = '#1a1c1c';
const CREAM = '#f9f4eb';

const path = gridPath(LOGO_GRID);

const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${LOGO_SIZE} ${LOGO_SIZE}" shape-rendering="crispEdges">
  <style>path{fill:${CHARCOAL}}@media (prefers-color-scheme:dark){path{fill:${CREAM}}}</style>
  <path d="${path}"/>
</svg>
`;
await writeFile(join(PUBLIC_DIR, 'favicon.svg'), favicon);

/** Cream mark on charcoal; `unit` px per square, so every edge falls on a whole pixel. */
async function tile(file: string, size: number, unit: number): Promise<void> {
  const offset = (size - LOGO_SIZE * unit) / 2;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" shape-rendering="crispEdges"><rect width="${size}" height="${size}" fill="${CHARCOAL}"/><path transform="translate(${offset} ${offset}) scale(${unit})" fill="${CREAM}" d="${path}"/></svg>`;
  await writeFile(join(PUBLIC_DIR, file), await sharp(Buffer.from(svg)).png().toBuffer());
}

await tile('favicon-32.png', 32, 3);
await tile('apple-touch-icon.png', 180, 15);
