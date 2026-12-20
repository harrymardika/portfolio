import { describe, expect, it } from 'bun:test';

import { orderedImages, thumbnailImage } from '@/lib/content';
import { projectSchema } from '@/lib/content/schemas';

const base = { title: 'Demo', summary: { en: 'A demo.' }, role: { en: 'Engineer' }, year: 2026 };
const image = (kind: string, src = `media/projects/demo-${kind}.webp`) => ({ src, alt: { en: `A ${kind}` }, kind });

describe('project images (T17.1)', () => {
  it('are optional and default to none', () => {
    expect(projectSchema.parse(base).images).toEqual([]);
  });

  it('need an English alt text and a known kind', () => {
    expect(projectSchema.safeParse({ ...base, images: [{ src: 'media/x.webp', kind: 'cover' }] }).success).toBe(false);
    expect(projectSchema.safeParse({ ...base, images: [image('screenshot')] }).success).toBe(false);
    expect(projectSchema.safeParse({ ...base, images: [image('cover')] }).success).toBe(true);
  });

  it('allow each kind once, three at most', () => {
    expect(projectSchema.safeParse({ ...base, images: [image('result'), image('result', 'media/b.webp')] }).success).toBe(
      false,
    );
    const four = [image('cover'), image('diagram'), image('result'), image('cover', 'media/b.webp')];
    expect(projectSchema.safeParse({ ...base, images: four }).success).toBe(false);
  });

  it('are shown cover, diagram, result, whatever the file order', () => {
    const project = projectSchema.parse({ ...base, images: [image('result'), image('cover'), image('diagram')] });
    expect(orderedImages(project).map((i) => i.kind)).toEqual(['cover', 'diagram', 'result']);
    expect(thumbnailImage(project)?.kind).toBe('cover');
  });

  it('use the first image as the thumbnail until there is a cover', () => {
    const project = projectSchema.parse({ ...base, images: [image('result'), image('diagram')] });
    expect(thumbnailImage(project)?.kind).toBe('diagram');
    expect(thumbnailImage(projectSchema.parse(base))).toBeUndefined();
  });
});
