import { describe, expect, it } from 'bun:test';

import { BAR_REACH, barShown } from '@/lib/motion/info-bar';

describe('barShown', () => {
  it('shows on a full first screen until the page has moved on', () => {
    expect(barShown(0, 3000, true)).toBe(true);
    expect(barShown(BAR_REACH, 3000, true)).toBe(true);
    expect(barShown(BAR_REACH + 1, 3000, true)).toBe(false);
  });

  it('shows at the end of every page', () => {
    for (const hero of [true, false]) {
      expect(barShown(3000, 3000, hero)).toBe(true);
      expect(barShown(3000 - BAR_REACH - 1, 3000, hero)).toBe(false);
    }
  });

  it('stays away from the top of a page without a full first screen', () => {
    expect(barShown(0, 3000, false)).toBe(false);
  });

  it('shows at once on a page that does not scroll, also while it is overscrolled', () => {
    expect(barShown(0, 0, false)).toBe(true);
    expect(barShown(20, 0, false)).toBe(true);
  });
});
