#!/usr/bin/env bun
/**
 * Screenshot of the public Decklify home page for the portfolio's project screens (T21.10b).
 * Opens only https://decklify.id/ in headless Chromium at 1440×960, closes the announcement bar,
 * waits for the intro loader, fonts, and images, then writes a 1080 px wide WebP of at most 80 KB.
 * Manual only, not part of the build. Clicks nothing else: no login, forms, or links.
 *   bun scripts/capture-screens.ts    → content/media/screens/decklify-home.webp
 */
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';

import { chromium } from '@playwright/test';
import sharp from 'sharp';

const URL = 'https://decklify.id/';
const OUT = join(import.meta.dir, '..', 'content/media/screens/decklify-home.webp');
const VIEWPORT = { width: 1440, height: 960 };
const WIDTH = 1080;
const MAX_BYTES = 80 * 1024;
/** Lowest quality tried before giving up; below this the image is too blurry to be useful. */
const MIN_QUALITY = 40;

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: VIEWPORT });
  const response = await page.goto(URL, { waitUntil: 'load', timeout: 60_000 });
  if (!response?.ok()) throw new Error(`${URL} answered ${response?.status() ?? 'no response'}`);

  // Wait for the intro loader (a full-viewport overlay) to finish and leave the layout.
  await page.waitForFunction(
    () => {
      const loader = document.querySelector('.loader');
      if (!loader) return true;
      const style = getComputedStyle(loader);
      return style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0;
    },
    undefined,
    { timeout: 30_000 },
  );

  // Close the announcement bar only, if it is there. It must be gone before the shot is taken.
  const dismiss = page.getByRole('button', { name: 'Dismiss announcement' });
  if (await dismiss.count()) {
    await dismiss.first().click();
    await page
      .getByText('A fresh new look is here', { exact: false })
      .waitFor({ state: 'hidden', timeout: 5_000 });
  }

  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() => Array.from(document.images).every((img) => img.complete), undefined, {
    timeout: 30_000,
  });
  // Let entrance transitions settle so the frame is not cut off mid-motion.
  await page.waitForTimeout(1_500);

  const png = await page.screenshot({ type: 'png', animations: 'disabled' });
  await mkdir(join(OUT, '..'), { recursive: true });

  let quality = 80;
  let data = await sharp(png).resize({ width: WIDTH }).webp({ quality }).toBuffer();
  while (data.length > MAX_BYTES && quality > MIN_QUALITY) {
    quality -= 5;
    data = await sharp(png).resize({ width: WIDTH }).webp({ quality }).toBuffer();
  }
  if (data.length > MAX_BYTES)
    throw new Error(`still ${Math.round(data.length / 1024)} KB at quality ${quality}`);

  await Bun.write(OUT, data);
  console.log(`Screen: decklify-home.webp ${Math.round(data.length / 1024)} KB, quality ${quality}`);
} finally {
  await browser.close();
}
