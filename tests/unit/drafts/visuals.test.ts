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
  coverLabel: 'leaf diseases',
  diagramLabel: 'from photo to answer',
  steps: [
    { label: 'leaf photo', note: '' },
    { label: 'resize', note: 'same size for all' },
    { label: 'CNN', note: '12 diseases' },
    { label: 'FastAPI', note: '' },
    { label: 'web demo', note: '' },
  ],
  outcomes: [
    { en: 'a web demo', id: 'demo web' },
    { en: '12 diseases recognized', id: '12 penyakit dikenali' },
  ],
  bars: [{ label: { en: 'test accuracy', id: 'akurasi uji' }, value: 94.2, display: '94.2%' }],
};

/** What the model answers: the bars are worked out later. */
const { bars: _bars, ...answered } = pictures;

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
  generatePictures(providers, renderCaseStudy(draft, singleCandidate(repo)), README, draft.metrics);

describe('unsupported', () => {
  const check = (value: string, locale: 'en' | 'id' = 'en') => unsupported(value, locale, README);

  it('finds numbers and names the README does not contain, and ignores plain words', () => {
    expect(check('YOLOv8 at 99% on FastAPI, quickly')).toEqual(['99', 'YOLOv8']);
    expect(check('CNN for 12 diseases, 94.2%')).toEqual([]);
    expect(check('Redis cache')).toEqual(['Redis']);
    // Whole numbers only: 94.2 does not support 4.2 or 2.
    expect(check('4.2 and 2')).toEqual(['4.2', '2']);
  });

  it('finds a known tool in lower case and a number written as a word', () => {
    expect(check('docker image')).toEqual(['docker']);
    expect(check('three models')).toEqual(['three']);
    expect(check('tiga model', 'id')).toEqual(['tiga']);
  });

  it('accepts the same fact written another way', () => {
    const source = 'Javanese script, three models, PDF export, Indonesian reviews.';
    for (const [value, locale] of [
      ['pembaca aksara Jawa', 'id'],
      ['ulasan bahasa Indonesia', 'id'],
      ['3 models', 'en'],
      ['PDFs', 'en'],
      ['one model', 'en'],
    ] as const)
      expect(unsupported(value, locale, source), value).toEqual([]);
    expect(unsupported('forty users', 'en', source)).toEqual(['forty']);
  });

  it('reads the numbers of both languages', () => {
    expect(check('akurasi 94,2%', 'id')).toEqual([]);
    expect(check('akurasi 99,9%', 'id')).toEqual(['99.9']);
    const source = 'Trained on 1,600 images, 2.500 citra uji.';
    expect(unsupported('1.600 citra dan 2.500 lagi', 'id', source)).toEqual([]);
    expect(unsupported('1600 and 2,500 images', 'en', source)).toEqual([]);
  });
});

describe('generatePictures', () => {
  it('asks for a JSON object with the same fields as the check', () => {
    expect<string[]>([...PICTURES_JSON_SCHEMA.required].sort()).toEqual(
      Object.keys(picturesSchema.shape).sort(),
    );
  });

  it('returns a good answer at once', async () => {
    expect(await generate([provider([answered])])).toEqual({ pictures, failures: [] });
  });

  it('asks once more with the reason when an answer is too long or invents a fact', async () => {
    const prompts: string[] = [];
    const invented = { ...answered, coverLabel: 'YOLOv8, 99% right' };
    const result = await generate([provider([invented, answered], prompts)]);
    expect(result.pictures).toEqual(pictures);
    expect(result.failures).toEqual([
      'Fake: pictures not usable (not in the README: 99, YOLOv8 (plain words are written in lower case))',
    ]);
    expect(prompts[1]).toContain('not in the README: 99, YOLOv8');

    const long = { ...answered, coverLabel: 'x'.repeat(25) };
    expect((await generate([provider([long, answered])])).pictures).toEqual(pictures);
  });

  it('holds the Indonesian texts to the README, too', async () => {
    const second = pictures.outcomes[1];
    for (const [outcome, reason] of [
      [{ en: 'a web demo', id: 'dipakai 50.000 orang' }, 'not in the README: 50000'],
      [{ en: 'a web demo', id: 'dengan TensorFlow' }, 'not in the README: TensorFlow'],
      [{ en: 'a web demo', id: 'demo untuk 12 penyakit' }, 'other numbers in Indonesian'],
      [{ en: '94.2% right', id: '94.2% benar' }, 'separator of the other language'],
    ] as const) {
      const answer = { ...answered, outcomes: [outcome, second] };
      const result = await generate([provider([answer, answer])]);
      expect(result.pictures, reason).toBeNull();
      expect(result.failures[0]).toContain(reason);
    }
  });

  it('does not take a number from the draft that the README does not have', async () => {
    const answer = { ...answered, coverLabel: '99.1% accuracy' };
    const study = 'The model reaches 99.1% accuracy.';
    expect((await generatePictures([provider([answer, answer])], study, README, [])).pictures).toBeNull();
  });

  it('keeps decimals out of the steps, cleans line breaks, and never logs text of the answer', async () => {
    const decimal = { ...answered, steps: [...pictures.steps.slice(1), { label: 'over 94.2', note: '' }] };
    const result = await generate([provider([decimal, { ...answered, coverLabel: 'leaf\n diseases' }])]);
    expect(result.failures[0]).toContain('a step has a decimal or a version');
    expect(result.pictures?.coverLabel).toBe('leaf diseases');

    const injected = { ...answered, 'x\n::error::injected': 1 };
    const { failures } = await generate([provider([injected, injected])]);
    expect(failures.join()).not.toContain('injected');
  });

  it('draws only percentages of the README, with labels it supports', async () => {
    const metric = (value: string, en: string, id: string) => ({ value, label: { en, id } });
    const metrics = [
      metric('94.2%', 'Accuracy', 'Akurasi'),
      metric('94.2%', 'Accuracy with Redis', 'Akurasi'),
      metric('94.2%', 'Accuracy', 'Akurasi 50.000 foto'),
      metric('12%', 'Diseases', 'Penyakit'), // 12 is a count in the README
    ];
    const { pictures: words } = await generatePictures([provider([answered])], '', README, metrics);
    expect(words?.bars.map((bar) => bar.label)).toEqual([{ en: 'Accuracy', id: 'Akurasi' }]);
  });

  it('rejects markup, moves to the next provider, and gives up with null', async () => {
    const unsafe = { ...answered, outcomes: [{ en: 'ok', id: '<b>x</b>' }, pictures.outcomes[1]] };
    expect((await generate([provider([unsafe, unsafe]), provider([answered])])).pictures).toEqual(pictures);
    const failed = await generate([provider([new Error('down')]), provider([unsafe, unsafe])]);
    expect(failed.pictures).toBeNull();
    expect(failed.failures).toHaveLength(3);
  });
});

describe('buildVisuals', () => {
  it('lays the steps out in rows that turn back, with bars for percentages', () => {
    const visuals = buildVisuals('plant-doctor', pictures);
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
    const plain = { ...pictures, bars: [] };
    const { result } = buildVisuals('plant-doctor', plain);
    expect(result?.type).toBe('list');
    expect(result?.items.map((item) => item.label)).toEqual(['A web demo', '12 diseases recognized']);
    expect(pictureImages('plant-doctor', plain)[2]?.alt.id).toBe(
      'Daftar hasil: demo web, 12 penyakit dikenali',
    );
  });

  it('accepts the most steps and the fewest', () => {
    const step = (index: number) => ({ label: `Step ${index}`, note: '' });
    for (const count of [3, 7]) {
      const steps = Array.from({ length: count }, (_, index) => step(index));
      expect(buildVisuals('x', { ...pictures, steps }).diagram?.nodes).toHaveLength(count);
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
    const item = await run([provider([answered])]);
    const { images } = projectSchema.parse(parseFrontmatter(item?.pictures?.markdown ?? '').data);
    expect(images.map((image) => image.kind)).toEqual(['cover', 'diagram', 'result']);
    expect(images[1]?.alt.en).toStartWith('Diagram: Leaf photo → Resize (same size for all) → CNN');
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
