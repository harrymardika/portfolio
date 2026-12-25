/**
 * Page-1 preview images of the public PDFs (T21.9a, docs/14-v2.2-motion-visuals.md §8), used by
 * scripts/generate-pdf.ts. A page with a phone number in its text never becomes an image (AGENTS.md §3).
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { basename, dirname } from 'node:path';

import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import sharp from 'sharp';

import { PHONE_PATTERN } from '../../src/lib/security/contact';

/** Rendered at 816 px (A4 at 96 dpi, rounded up), then scaled down so small text stays smooth. */
const RENDER_WIDTH = 816;
const PREVIEW_WIDTH = 272;

/** The part of pdf.js's canvas factory used here; its own types only say `object`. */
interface CanvasFactory {
  create(
    width: number,
    height: number,
  ): {
    canvas: HTMLCanvasElement & { toBuffer(mime: 'image/png'): Buffer };
    context: CanvasRenderingContext2D;
  };
}

/** Throws when the text items of a page hold a phone number. The message never quotes the text. */
export function assertNoPhoneNumber(strings: readonly string[], file: string): void {
  // pdf.js returns spaces as separate items; collapse runs of whitespace before matching.
  if (PHONE_PATTERN.test(strings.join(' ').replace(/\s+/g, ' '))) {
    throw new Error(`PDF preview: page 1 of ${file} holds a phone number; no image was written.`);
  }
}

/** Write page 1 of the PDF at `pdfPath` as a WebP image at `imagePath`; returns its size in bytes. */
export async function writePdfPreview(pdfPath: string, imagePath: string): Promise<number> {
  const file = basename(pdfPath);
  const task = getDocument({ data: new Uint8Array(await readFile(pdfPath)) });
  try {
    const doc = await task.promise;
    const page = await doc.getPage(1);
    const { items } = await page.getTextContent();
    assertNoPhoneNumber(
      items.map((item) => ('str' in item ? item.str : '')),
      file,
    );
    const viewport = page.getViewport({ scale: RENDER_WIDTH / page.getViewport({ scale: 1 }).width });
    const { canvas, context } = (doc.canvasFactory as CanvasFactory).create(
      Math.round(viewport.width),
      Math.round(viewport.height),
    );
    await page.render({ canvasContext: context, canvas, viewport }).promise;
    const webp = await sharp(canvas.toBuffer('image/png'))
      .resize(PREVIEW_WIDTH)
      .webp({ quality: 80 })
      .toBuffer();
    await mkdir(dirname(imagePath), { recursive: true });
    await writeFile(imagePath, webp);
    return webp.length;
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new Error(`PDF preview failed for ${file}: ${reason}`, { cause: error });
  } finally {
    await task.destroy();
  }
}
