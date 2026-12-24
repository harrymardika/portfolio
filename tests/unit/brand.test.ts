import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import sharp from 'sharp';

import { gridPath, LOGO_GRID, LOGO_SIZE } from '@/lib/brand/logo';

const PUBLIC_DIR = join(import.meta.dir, '..', '..', 'public');

describe('logo', () => {
  it('is an 8×8 grid of filled and empty squares', () => {
    expect(LOGO_GRID).toHaveLength(LOGO_SIZE);
    for (const row of LOGO_GRID) expect(row).toMatch(/^[01]{8}$/);
  });

  it('draws one square per filled cell', () => {
    const filled = LOGO_GRID.join('').replaceAll('0', '').length;
    expect(gridPath(LOGO_GRID).match(/M/g)).toHaveLength(filled);
  });

  it('is the source of the committed favicon (run `bun run brand` after a change)', () => {
    expect(readFileSync(join(PUBLIC_DIR, 'favicon.svg'), 'utf8')).toContain(gridPath(LOGO_GRID));
  });

  it.each([
    ['favicon-32.png', 32, 3],
    ['apple-touch-icon.png', 180, 15],
  ] as const)('is drawn in %s', async (file, size, unit) => {
    const { data, info } = await sharp(join(PUBLIC_DIR, file))
      .greyscale()
      .raw()
      .toBuffer({ resolveWithObject: true });
    expect([info.width, info.height]).toEqual([size, size]);
    const offset = (size - LOGO_SIZE * unit) / 2;
    const middle = Math.floor(unit / 2);
    const drawn = LOGO_GRID.map((row, y) =>
      Array.from(row, (_, x) => {
        const index = (offset + y * unit + middle) * size + offset + x * unit + middle;
        return (data[index * info.channels] ?? 0) > 128 ? '1' : '0';
      }).join(''),
    );
    expect(drawn).toEqual([...LOGO_GRID]);
  });
});
