/**
 * Checks the real visuals.yaml files against the case studies they describe, so no picture
 * shows a number or a claim that the case study does not make (docs/12-v2.md §D).
 */
import { describe, expect, it } from 'bun:test';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { parseFrontmatter } from '@/lib/content/frontmatter';
import { projectSchema } from '@/lib/content/schemas';
import { readVisuals, visualsSlugs } from '@/lib/visuals/load';
import type { Visuals } from '@/lib/visuals/schema';

const ROOT = join(import.meta.dir, '../../..');
const slugs = visualsSlugs(ROOT);

const caseStudyPath = (slug: string): string => join(ROOT, 'content', 'projects', `${slug}.md`);
const caseStudyText = (slug: string): string => readFileSync(caseStudyPath(slug), 'utf8');

/** Every source of a visuals file, in order: cover, diagram, then each result item. */
function sourcesOf(visuals: Visuals): string[] {
  const items: { source: string }[] = visuals.result?.items ?? [];
  const diagram = visuals.diagram ? [visuals.diagram.source] : [];
  return [visuals.cover.source, ...diagram, ...items.map((item) => item.source)];
}

/** The bars of a result, or none for a list result. */
function barsOf(visuals: Visuals): { label: string; value: number; display: string; source: string }[] {
  return visuals.result?.type === 'bars' ? visuals.result.items : [];
}

/** GitHub's heading anchor for a `## Heading`: lower case, words joined with hyphens. */
const slugifyHeading = (heading: string): string =>
  heading
    .trim()
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-');

const headingSlugs = (body: string): string[] =>
  body
    .split(/\r?\n/)
    .filter((line) => line.startsWith('## '))
    .map((line) => slugifyHeading(line.slice(3)));

describe('visuals files (T17.2 honesty)', () => {
  it('finds at least one visuals.yaml', () => {
    expect(slugs.length).toBeGreaterThan(0);
  });

  for (const slug of slugs) {
    describe(slug, () => {
      it('reads and validates against the schema', () => {
        expect(() => readVisuals(ROOT, slug)).not.toThrow();
      });

      it('has a matching case study in content/projects/', () => {
        expect(existsSync(caseStudyPath(slug))).toBe(true);
      });

      it('names a source that exists, with a section that is a frontmatter key or a ## heading', () => {
        const visuals = readVisuals(ROOT, slug);
        const problems = sourcesOf(visuals).flatMap((source) => {
          if (!source.startsWith('content/')) return [];
          const [path = '', section = ''] = source.split('#');
          const file = join(ROOT, path);
          if (!existsSync(file)) return [`${source}: file not found`];
          if (!path.endsWith('.md')) return [`${source}: not a Markdown file`];
          const { data, body } = parseFrontmatter(readFileSync(file, 'utf8'));
          const keys = data !== null && typeof data === 'object' ? Object.keys(data) : [];
          if (keys.includes(section) || headingSlugs(body).includes(section)) return [];
          return [`${source}: no frontmatter key or ## heading "${section}"`];
        });
        expect(problems).toEqual([]);
      });

      it('quotes every bar value verbatim from the case study', () => {
        const text = caseStudyText(slug);
        const missing = barsOf(readVisuals(ROOT, slug))
          .map((item) => item.display)
          .filter((display) => !text.includes(display));
        expect(missing).toEqual([]);
      });

      it('gives each bar value equal to its display, or to its display times 100', () => {
        const mismatched = barsOf(readVisuals(ROOT, slug)).flatMap((item) => {
          const bare = item.display.endsWith('%') ? item.display.slice(0, -1) : item.display;
          const number = Number(bare);
          const ok = item.value === number || Math.abs(item.value - number * 100) < 1e-9;
          return ok ? [] : [`${item.label}: value ${item.value} vs display ${item.display}`];
        });
        expect(mismatched).toEqual([]);
      });

      it('has one cover, diagram and result in the frontmatter: the generated one, or a real picture', () => {
        const { data } = parseFrontmatter(caseStudyText(slug));
        const { images } = projectSchema.parse(data);
        const visuals = readVisuals(ROOT, slug);
        expect(images.map((image) => image.kind).sort()).toEqual(['cover', 'diagram', 'result']);
        for (const { kind, src } of images) {
          const generated = `media/projects/${slug}/${kind}.webp`;
          if (visuals[kind]) expect(src).toBe(generated);
          else expect(src).not.toBe(generated);
          expect(existsSync(join(ROOT, 'content', src))).toBe(true);
        }
      });
    });
  }

  it('covers every published case study (T17.3): a new one needs its visuals.yaml before it goes live', () => {
    const published = readdirSync(join(ROOT, 'content', 'projects'))
      .filter((file) => file.endsWith('.md'))
      .map((file) => file.slice(0, -'.md'.length))
      .filter((slug) => !projectSchema.parse(parseFrontmatter(caseStudyText(slug)).data).draft);
    expect(published.filter((slug) => !slugs.includes(slug))).toEqual([]);
  });

  describe('known numbers', () => {
    it('aksara-jawa-yolo bars quote 96%, 0.97 and 99.6% from its result section', () => {
      const visuals = readVisuals(ROOT, 'aksara-jawa-yolo');
      expect(barsOf(visuals).map((item) => item.display)).toEqual(['96%', '0.97', '99.6%']);
      expect(barsOf(visuals).map((item) => item.value)).toEqual([96, 97, 99.6]);
      expect(caseStudyText('aksara-jawa-yolo')).toContain('0.97 macro F1');
    });

    it('bca-stock-lstm bars quote the RMSE values 0.0052 and 0.0186', () => {
      const visuals = readVisuals(ROOT, 'bca-stock-lstm');
      expect(barsOf(visuals).map((item) => item.display)).toEqual(['0.0052', '0.0186']);
      expect(barsOf(visuals).map((item) => item.value)).toEqual([0.0052, 0.0186]);
    });
  });
});
