import { describe, expect, it } from 'bun:test';

import { findOrganization } from '@/lib/content';
import { milestoneSchema, organizationSchema } from '@/lib/content/schemas';

const list = [
  organizationSchema.parse({ id: 'acme', names: ['PT Acme Tbk', 'Acme'], short: 'Acme' }),
  organizationSchema.parse({ id: 'campus', names: ['Acme Campus'] }),
];

describe('findOrganization', () => {
  it('matches any listed name exactly, ignoring surrounding whitespace', () => {
    expect(findOrganization('PT Acme Tbk', list)?.id).toBe('acme');
    expect(findOrganization('  Acme \n', list)?.id).toBe('acme');
    expect(findOrganization('Acme Campus', list)?.id).toBe('campus');
  });

  it('does not match partial names, other casing, or an empty name', () => {
    for (const name of ['PT Acme', 'acme', 'Acme Campus Depok', ''])
      expect(findOrganization(name, list)).toBeUndefined();
  });
});

describe('organizationSchema', () => {
  const base = { id: 'acme', names: ['Acme'] };

  it('needs at least one name', () => {
    expect(organizationSchema.safeParse({ ...base, names: [] }).success).toBe(false);
  });

  it('rejects a logo without a source', () => {
    const logo = 'media/logos/acme.webp';
    expect(organizationSchema.safeParse({ ...base, logo }).success).toBe(false);
    expect(organizationSchema.safeParse({ ...base, logo, source: 'https://example.com/' }).success).toBe(true);
  });

  it('rejects a source that is not a web address', () => {
    expect(organizationSchema.safeParse({ ...base, source: 'javascript:alert(1)' }).success).toBe(false);
  });
});

describe('milestoneSchema visuals', () => {
  const base = { id: 'm', position: 0, year: 2025, title: { en: 'T' }, subtitle: { en: 'S' } };
  const image = { src: 'media/x.webp', alt: { en: 'A picture' } };

  it('takes an image or an icon, or neither', () => {
    for (const visual of [{}, { image }, { icon: 'trophy' }])
      expect(milestoneSchema.safeParse({ ...base, ...visual }).success).toBe(true);
  });

  it('rejects an image together with an icon', () => {
    const result = milestoneSchema.safeParse({ ...base, image, icon: 'trophy' });
    expect(result.error?.issues.map((issue) => issue.message)).toEqual(['Use `image` or `icon`, not both']);
  });

  it('rejects an image without alt text and an unknown icon', () => {
    expect(milestoneSchema.safeParse({ ...base, image: { src: image.src } }).success).toBe(false);
    expect(milestoneSchema.safeParse({ ...base, icon: 'rocket' }).success).toBe(false);
  });
});
