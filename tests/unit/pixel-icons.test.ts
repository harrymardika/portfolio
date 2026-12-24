import { describe, expect, it } from 'bun:test';

import { LOGO_GRID } from '../../src/lib/brand/logo';
import { UI } from '../../src/lib/i18n';
import { PILL_SECTIONS, PIXEL_ICONS, sectionKey } from '../../src/lib/pixel-icons';

describe('pixel icons', () => {
  it('has only 8x8 grids of 0 and 1 with at least one filled cell', () => {
    for (const grid of Object.values(PIXEL_ICONS)) {
      expect(grid).toHaveLength(8);
      for (const row of grid) {
        expect(row).toMatch(/^[01]{8}$/);
      }
      expect(grid.join('')).toContain('1');
    }
  });

  it('uses the shared logo grid', () => {
    expect(PIXEL_ICONS.logo).toBe(LOGO_GRID);
  });

  it('gives every pill section an existing icon and a UI label', () => {
    for (const { label, icon } of Object.values(PILL_SECTIONS)) {
      expect(Object.keys(PIXEL_ICONS)).toContain(icon);
      expect(label in UI.en).toBe(true);
    }
  });

  it('names a section by data-pill, then by its heading, then by its id', () => {
    expect(sectionKey('work', 'other-title', 'id')).toBe('work');
    expect(sectionKey(undefined, 'journey-title', 'id')).toBe('journey');
    expect(sectionKey(undefined, 'journey', 'id')).toBe('journey');
    expect(sectionKey(undefined, null, 'about')).toBe('about');
    expect(sectionKey('', '', 'contact')).toBe('contact');
  });
});
