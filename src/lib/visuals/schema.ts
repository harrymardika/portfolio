/**
 * Input of scripts/generate-project-visuals.ts: content/media/projects/<slug>/visuals.yaml
 * (docs/04-content-guide.md, T17.2). Every picture names where its words and numbers come from,
 * so nothing in an image is made up (docs/12-v2.md §D).
 */
import { z } from 'astro/zod';

export const COVER_MOTIFS = [
  'class-grid',
  'detection',
  'time-series',
  'text',
  'pipeline',
  'chat',
  'heatmap',
  'clusters',
] as const;

/** Diagram grid: three columns keep the node text readable on a phone. */
export const DIAGRAM_COLUMNS = 3;
export const DIAGRAM_ROWS = 3;

/** Short enough to fit its box at the fixed type size. */
const text = (max: number) => z.string().trim().min(1).max(max, `Keep it to ${max} characters`);

/** A case study section (or its frontmatter), or a page of the project's repository. */
const source = z
  .string()
  .regex(
    /^(content\/[\w./-]+#[\w-]+|https:\/\/github\.com\/\S+)$/,
    'Point to "content/projects/<slug>.md#<section>" or a https://github.com/ URL',
  );

const coverSchema = z
  .strictObject({
    motif: z.enum(COVER_MOTIFS),
    label: text(24),
    /** class-grid only: one character per class, e.g. the letters of a script. */
    glyphs: text(40).optional(),
    source,
  })
  .refine((cover) => cover.glyphs === undefined || cover.motif === 'class-grid', {
    message: '`glyphs` belongs to the class-grid motif',
    path: ['glyphs'],
  });

const nodeSchema = z.strictObject({
  id: text(24),
  label: text(15),
  note: text(22).optional(),
  col: z
    .number()
    .int()
    .min(0)
    .max(DIAGRAM_COLUMNS - 1),
  row: z
    .number()
    .int()
    .min(0)
    .max(DIAGRAM_ROWS - 1),
});

const diagramSchema = z
  .strictObject({
    label: text(24),
    nodes: z.array(nodeSchema).min(2).max(7),
    edges: z.array(z.strictObject({ from: text(24), to: text(24) })).min(1),
    source,
  })
  .superRefine((diagram, context) => {
    const ids = new Set(diagram.nodes.map((node) => node.id));
    const cells = new Set(diagram.nodes.map((node) => `${node.col},${node.row}`));
    if (ids.size !== diagram.nodes.length)
      context.addIssue({ code: 'custom', message: 'Node ids must be unique', path: ['nodes'] });
    if (cells.size !== diagram.nodes.length)
      context.addIssue({ code: 'custom', message: 'Two nodes share a cell', path: ['nodes'] });
    diagram.edges.forEach((edge, index) => {
      if (!ids.has(edge.from) || !ids.has(edge.to) || edge.from === edge.to)
        context.addIssue({
          code: 'custom',
          message: 'An edge joins two different nodes by id',
          path: ['edges', index],
        });
    });
  });

/** Numbers from the case study, as bars on one shared scale that starts at zero. */
const barsSchema = z
  .strictObject({
    type: z.literal('bars'),
    label: text(24),
    max: z.number().positive(),
    note: text(48).optional(),
    items: z
      .array(
        z.strictObject({
          label: text(28),
          value: z.number().nonnegative(),
          /** The value exactly as the case study writes it. */
          display: text(8),
          source,
        }),
      )
      .min(1)
      .max(3),
  })
  .refine((result) => result.items.every((item) => item.value <= result.max), {
    message: 'No value may exceed `max`',
    path: ['max'],
  });

/** For a project without result numbers: what it actually produces. */
const listSchema = z.strictObject({
  type: z.literal('list'),
  label: text(24),
  note: text(48).optional(),
  items: z
    .array(z.strictObject({ label: text(34), source }))
    .min(2)
    .max(4),
});

export const visualsSchema = z.strictObject({
  cover: coverSchema,
  /** Left out when the case study shows a real picture of that kind instead (a sketch, a screenshot). */
  diagram: diagramSchema.optional(),
  result: z.discriminatedUnion('type', [barsSchema, listSchema]).optional(),
});

export type Visuals = z.infer<typeof visualsSchema>;
export type CoverMotif = (typeof COVER_MOTIFS)[number];
export type DiagramSpec = NonNullable<Visuals['diagram']>;
export type ResultSpec = NonNullable<Visuals['result']>;
