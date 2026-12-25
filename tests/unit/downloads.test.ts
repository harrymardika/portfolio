import { describe, expect, it } from 'bun:test';

import {
  allDownloads,
  downloadFileName,
  downloadPath,
  fileSlug,
  previewPath,
  printPath,
  variantDownloads,
} from '@/lib/downloads';

describe('downloads', () => {
  it('builds stable, URL-safe file names', () => {
    expect(fileSlug('Harry Mardika')).toBe('Harry-Mardika');
    expect(fileSlug('  José  O’Neil ')).toBe('Jose-O-Neil');
    expect(downloadFileName('Harry Mardika', 'cv', 'en')).toBe('Harry-Mardika-CV-EN.pdf');
    expect(downloadFileName('Harry Mardika', 'portfolio', 'id')).toBe('Harry-Mardika-Portfolio-ID.pdf');
  });

  it('points at the downloads folder and the localized print pages', () => {
    expect(downloadPath('Harry Mardika', 'cv', 'id')).toBe('/downloads/Harry-Mardika-CV-ID.pdf');
    expect(printPath('cv', 'en')).toBe('/print/cv/');
    expect(printPath('portfolio', 'id')).toBe('/id/print/portfolio/');
  });

  it('points at the preview image of a PDF', () => {
    expect(previewPath('Harry-Mardika-CV-EN.pdf')).toBe('/downloads/previews/Harry-Mardika-CV-EN.webp');
  });

  it('lists each kind in each locale', () => {
    expect(allDownloads('Harry Mardika').map((d) => d.file)).toEqual([
      'Harry-Mardika-CV-EN.pdf',
      'Harry-Mardika-CV-ID.pdf',
      'Harry-Mardika-Portfolio-EN.pdf',
      'Harry-Mardika-Portfolio-ID.pdf',
    ]);
  });

  it('puts CV variants in their own folder, one per locale', () => {
    const variants = [{ id: 'data-engineer', name: { en: 'Data Engineer' } }];
    expect(variantDownloads('Harry Mardika', variants)).toEqual([
      {
        kind: 'cv',
        locale: 'en',
        file: 'cv/Harry-Mardika-CV-Data-Engineer-EN.pdf',
        source: '/print/cv/data-engineer/',
      },
      {
        kind: 'cv',
        locale: 'id',
        file: 'cv/Harry-Mardika-CV-Data-Engineer-ID.pdf',
        source: '/id/print/cv/data-engineer/',
      },
    ]);
  });
});
