import { describe, expect, it } from 'bun:test';

import { SOCIAL_PLATFORMS } from '@/lib/content/schemas';
import { SOCIAL_LABELS } from '@/lib/navigation';
import { SOCIAL_ICONS } from '@/lib/social-icons';

describe('social icons', () => {
  it('has one mark and one name for every platform a profile can use', () => {
    const platforms = [...SOCIAL_PLATFORMS].sort();
    expect(Object.keys(SOCIAL_ICONS).sort()).toEqual(platforms);
    expect(Object.keys(SOCIAL_LABELS).sort()).toEqual(platforms);
  });

  it('draws each platform with its own SVG path', () => {
    const paths = Object.values(SOCIAL_ICONS);
    for (const path of paths) expect(path).toMatch(/^M[\d\s.,a-z-]+$/i);
    expect(new Set(paths).size).toBe(paths.length);
  });
});
