/**
 * Checks the generated PDFs themselves (scripts/generate-pdf.ts), not just the print pages:
 * page count, selectable text, no phone number, size budget, and document title; and their page-1
 * preview images (T21.9a).
 */
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import sharp from 'sharp';

import type { TextItem } from 'pdfjs-dist/types/src/display/api';

import { localize } from '../../src/lib/content/localize';
import { PHONE_PATTERN } from '../../src/lib/security/contact';
import { allDownloads, previewPath, variantDownloads } from '../../src/lib/downloads';
import { expect, test, cvVariants } from './helpers';

async function readPdf(bytes: Buffer) {
  const doc = await getDocument({ data: new Uint8Array(bytes), useSystemFonts: false }).promise;
  const pages: string[] = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const content = await (await doc.getPage(i)).getTextContent();
    pages.push(content.items.map((item) => (item as TextItem).str ?? '').join(' '));
  }
  const { info } = (await doc.getMetadata()) as { info: { Title?: string } };
  // pdf.js returns spaces as separate items; collapse runs of whitespace before matching.
  return { numPages: doc.numPages, text: pages.join('\n').replace(/\s+/g, ' '), title: info.Title ?? '' };
}

const CASES: { file: string; maxPages: number; maxBytes: number; mustContain: string[] }[] = [
  {
    file: 'Harry-Mardika-CV-EN.pdf',
    maxPages: 2,
    maxBytes: 1_000_000,
    mustContain: ['EXPERIENCE', 'Decklify'],
  },
  {
    file: 'Harry-Mardika-CV-ID.pdf',
    maxPages: 2,
    maxBytes: 1_000_000,
    mustContain: ['PENGALAMAN', 'Mendirikan Decklify'],
  },
  {
    file: 'Harry-Mardika-Portfolio-EN.pdf',
    maxPages: 10,
    maxBytes: 3_000_000,
    mustContain: ['Selected work'],
  },
  {
    file: 'Harry-Mardika-Portfolio-ID.pdf',
    maxPages: 10,
    maxBytes: 3_000_000,
    mustContain: ['Karya pilihan'],
  },
];

// CV variants (T10.2): same budgets as the general CV, and the variant's own role line.
for (const variant of cvVariants()) {
  for (const download of variantDownloads('Harry Mardika', [variant])) {
    CASES.push({
      file: download.file,
      maxPages: 2,
      maxBytes: 1_000_000,
      mustContain: [localize(variant.role, download.locale)],
    });
  }
}

for (const { file, maxPages, maxBytes, mustContain } of CASES) {
  test(`${file} is generated with selectable text and no phone number`, async ({ request }) => {
    test.skip(test.info().project.name !== 'desktop', 'PDF content does not depend on the browser viewport');
    const response = await request.get(`/downloads/${file}`);
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('pdf');

    const bytes = await response.body();
    expect(bytes.length).toBeLessThan(maxBytes);

    const pdf = await readPdf(bytes);
    expect(pdf.numPages).toBeGreaterThan(0);
    expect(pdf.numPages).toBeLessThanOrEqual(maxPages);
    expect(pdf.title).toContain('Harry Mardika');
    expect(pdf.text).toContain('Harry Mardika');
    // Case-insensitive: CSS text-transform turns some headings into capitals in the PDF text.
    for (const phrase of mustContain) expect(pdf.text.toLowerCase()).toContain(phrase.toLowerCase());
    expect(pdf.text).not.toMatch(PHONE_PATTERN);
    expect(pdf.text).not.toContain('**');
    // A hyphen must stay a hyphen in the text layer, or ATS keywords like "F1-score" do not match (T16.5).
    if (file.includes('-CV-')) expect(pdf.text).not.toMatch(/\d\u2212/);
  });
}

for (const { file } of allDownloads('Harry Mardika')) {
  test(`${file} has a light page-1 preview image`, async ({ request }) => {
    test.skip(test.info().project.name !== 'desktop', 'The image does not depend on the browser viewport');
    const response = await request.get(previewPath(file));
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('image/webp');

    const bytes = await response.body();
    expect(bytes.length).toBeGreaterThan(1024);
    expect(bytes.length).toBeLessThanOrEqual(40 * 1024);

    const { format, width } = await sharp(bytes).metadata();
    expect(format).toBe('webp');
    expect(width).toBe(272);
  });
}
