import { describe, expect, it } from 'bun:test';

import {
  buildVisuals,
  generatePictures,
  type Draft,
  type Pictures,
  pictureImages,
  picturesSchema,
  PICTURES_JSON_SCHEMA,
  type Provider,
  renderCaseStudy,
  runDrafts,
  type PublishedDraft,
  singleCandidate,
  unsupported,
  visualsYaml,
} from '@/lib/drafts';
import { parseFrontmatter } from '@/lib/content/frontmatter';
import { projectSchema } from '@/lib/content/schemas/entities';
import { type ApiRepo, githubConfigSchema } from '@/lib/github';
import { visualsSchema } from '@/lib/visuals/schema';
import { load } from 'js-yaml';

const repo: ApiRepo = {
  name: 'plant-doctor',
  description: 'Leaf disease detector',
  html_url: 'https://github.com/harrymardika/plant-doctor',
  homepage: null,
  topics: ['portfolio'],
  language: 'Python',
  stargazers_count: 0,
  fork: false,
  archived: false,
  private: false,
  created_at: '2025-03-01T00:00:00Z',
  pushed_at: '2026-02-01T00:00:00Z',
};

const draft: Draft = {
  title: 'Plant Disease Detector',
  summary: { en: 'Detects leaf diseases from photos.', id: 'Mendeteksi penyakit daun dari foto.' },
  role: { en: 'Developer', id: 'Pengembang' },
  tags: ['PyTorch', 'FastAPI'],
  metrics: [{ value: '94.2%', label: { en: 'test accuracy', id: 'akurasi uji' } }],
  problem: { en: 'Farmers spot diseases too late.', id: 'Petani terlambat mengenali penyakit.' },
  approach: { en: 'A CNN served with FastAPI.', id: 'CNN yang disajikan dengan FastAPI.' },
  result: [{ en: 'A web demo for 12 diseases.', id: 'Demo web untuk 12 penyakit.' }],
};
const README = `# Plant doctor\n${'Leaf photos are resized and classified by a CNN behind FastAPI. '.repeat(5)}Accuracy 94.2%, 12 diseases.`;

const pictures: Pictures = {
  motif: 'class-grid',
  coverLabel: 'Leaf diseases',
  diagramLabel: 'From photo to answer',
  steps: [
    { label: 'Leaf photo', note: '' },
    { label: 'Resize', note: 'same size for all' },
    { label: 'CNN', note: '12 diseases' },
    { label: 'FastAPI', note: '' },
    { label: 'Web demo', note: '' },
  ],
  outcomes: [
    { en: 'A web demo', id: 'Demo web' },
    { en: '12 diseases recognized', id: '12 penyakit dikenali' },
  ],
};

const provider = (answers: unknown[], prompts: string[] = []): Provider => ({
  name: 'Fake',
  model: 'fake-1',
  complete: async (prompt) => {
    prompts.push(prompt.user);
    const next = answers.shift();
    if (next instanceof Error) throw next;
    return JSON.stringify(next);
  },
});
const generate = (providers: Provider[]) =>
  generatePictures(providers, renderCaseStudy(draft, singleCandidate(repo)), README);

describe('unsupported', () => {
  it('names numbers and product names the text does not contain, and ignores plain words', () => {
    expect(unsupported('YOLOv8 at 99% on FastAPI, quickly', README)).toEqual(['YOLOv8', '99']);
    expect(unsupported('CNN for 12 diseases, 94.2%', README)).toEqual([]);
    // Whole numbers only: 94.2 does not support 4.2, nor 12 support 2.
    expect(unsupported('4.2 and 2', README)).toEqual(['4.2', '2']);
  });
});

describe('generatePictures', () => {
  it('asks for a JSON object with the same fields as the check', () => {
    expect<string[]>([...PICTURES_JSON_SCHEMA.required].sort()).toEqual(
      Object.keys(picturesSchema.shape).sort(),
    );
  });

  it('returns a good answer at once', async () => {
    expect(await generate([provider([pictures])])).toEqual({ pictures, failures: [] });
  });

  it('asks once more with the reason when an answer is too long or invents a fact', async () => {
    const prompts: string[] = [];
    const invented = { ...pictures, coverLabel: 'YOLOv8, 99% right' };
    const result = await generate([provider([invented, pictures], prompts)]);
    expect(result.pictures).toEqual(pictures);
    expect(result.failures).toEqual(['Fake: pictures not usable (not in the text: YOLOv8, 99)']);
    expect(prompts[1]).toContain('not in the text: YOLOv8, 99');

    const long = { ...pictures, coverLabel: 'x'.repeat(25) };
    expect((await generate([provider([long, pictures])])).pictures).toEqual(pictures);
  });

  it('rejects markup, moves to the next provider, and gives up with null', async () => {
    const unsafe = { ...pictures, outcomes: [{ en: 'ok', id: '<b>x</b>' }, pictures.outcomes[1]] };
    expect((await generate([provider([unsafe, unsafe]), provider([pictures])])).pictures).toEqual(pictures);
    const failed = await generate([provider([new Error('down')]), provider([unsafe, unsafe])]);
    expect(failed.pictures).toBeNull();
    expect(failed.failures).toHaveLength(3);
  });
});

describe('buildVisuals', () => {
  it('lays the steps out in rows that turn back, with bars for percentages', () => {
    const visuals = buildVisuals('plant-doctor', draft, pictures);
    expect(visuals.diagram?.nodes.map((node) => [node.col, node.row])).toEqual([
      [0, 0],
      [1, 0],
      [2, 0],
      [2, 1],
      [1, 1],
    ]);
    expect(visuals.diagram?.edges).toHaveLength(4);
    expect(visuals.result).toMatchObject({ type: 'bars', items: [{ value: 94.2, display: '94.2%' }] });
    expect(visualsSchema.parse(load(visualsYaml('plant-doctor', visuals)))).toEqual(visuals);
  });

  it('lists the outcomes when no metric fits a bar', () => {
    const plain = { ...draft, metrics: [{ value: '1,600', label: { en: 'images', id: 'citra' } }] };
    const { result } = buildVisuals('plant-doctor', plain, pictures);
    expect(result?.type).toBe('list');
    expect(result?.items.map((item) => item.label)).toEqual(['A web demo', '12 diseases recognized']);
    expect(pictureImages('plant-doctor', plain, pictures)[2]?.alt.id).toBe(
      'Daftar hasil: Demo web, 12 penyakit dikenali',
    );
  });

  it('accepts the most steps and the fewest', () => {
    const step = (index: number) => ({ label: `Step ${index}`, note: '' });
    for (const count of [3, 7]) {
      const steps = Array.from({ length: count }, (_, index) => step(index));
      expect(buildVisuals('x', draft, { ...pictures, steps }).diagram?.nodes).toHaveLength(count);
    }
  });
});

describe('a draft with pictures', () => {
  const config = githubConfigSchema.parse({ username: 'harrymardika', topic: 'portfolio' });
  const run = async (pictureProviders: Provider[]) => {
    const published: PublishedDraft[] = [];
    await runDrafts(
      config,
      [provider([draft])],
      {
        listRepos: async () => [repo],
        readme: async () => README,
        existing: async () => [],
        draftBranches: async () => [],
        publish: async (item) => void published.push(item),
        log: () => {},
        warn: () => {},
        today: () => '2026-12-25',
      },
      pictureProviders,
    );
    return published[0];
  };

  it('lists the three pictures with alt texts in both languages', async () => {
    const item = await run([provider([pictures])]);
    const { images } = projectSchema.parse(parseFrontmatter(item?.pictures?.markdown ?? '').data);
    expect(images.map((image) => image.kind)).toEqual(['cover', 'diagram', 'result']);
    expect(images[1]?.alt.en).toStartWith('Diagram: Leaf photo → Resize (same size for all)');
    expect(images[2]?.alt).toEqual({
      en: 'Bars: test accuracy 94.2%',
      id: 'Diagram batang: akurasi uji 94,2%',
    });
    // The version without pictures stays available for when they cannot be drawn.
    expect(projectSchema.parse(parseFrontmatter(item?.markdown ?? '').data).images).toEqual([]);
  });

  it('is still published without pictures when no model gives usable words', async () => {
    const item = await run([provider([new Error('down')])]);
    expect(item?.pictures).toBeNull();
    expect(item?.markdown).toContain('## Problem');
  });
});
