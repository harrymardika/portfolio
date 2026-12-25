/**
 * Schemas for every file in `content/` (docs/04-content-guide.md §3).
 * Content types are inferred from these schemas; never redeclare them by hand.
 */
import { z } from 'astro/zod';

import { CATEGORY_ICON_NAMES } from '../../category-icon-names';
import { PROJECT_IMAGE_KINDS } from '../image-kinds';

import {
  endDate,
  isValidRange,
  localizedText,
  slug,
  visibility,
  year,
  yearMonth,
  yearOrYearMonth,
} from './primitives';

const RANGE_ERROR = { message: '`end` must not be before `start`', path: ['end'] };
const hasValidRange = (item: { start: string; end: string }): boolean => isValidRange(item.start, item.end);

export const SOCIAL_PLATFORMS = [
  'linkedin',
  'instagram',
  'github',
  'medium',
  'scholar',
  'researchgate',
  'email',
] as const;
export const EXPERIENCE_CATEGORIES = ['work', 'founder', 'research', 'leadership', 'teaching', 'program'] as const;

/** Focus labels on highlights; a CV variant shows the highlights of its focus (T10.1). */
export const FOCUS_AREAS = ['ai', 'data', 'product', 'project', 'leadership'] as const;

/** CV sections a variant can order or leave out; the summary always comes first. */
export const CV_SECTIONS = [
  'education',
  'skills',
  'experience',
  'projects',
  'publications',
  'leadership',
  'training',
  'awards',
  'certifications',
] as const;

/**
 * One achievement line. `focus` is optional: an unlabeled highlight shows in every CV variant;
 * the website, the general CV, and the portfolio ignore it.
 */
export const highlight = localizedText.extend({
  focus: z.array(z.enum(FOCUS_AREAS)).min(1).optional(),
});

export const profileSchema = z.strictObject({
  name: z.string().trim().min(1),
  role: localizedText,
  headline: localizedText,
  tagline: localizedText,
  summary: localizedText,
  /** Short intro under the hero on the home page (T19.6). */
  intro: localizedText,
  location: z.string().trim().min(1),
  email: z.email(),
  photo: z.string().trim().min(1),
  /** Photo of the PDFs; empty = the same as `photo`. */
  photo_print: z.string().trim().min(1).nullish(),
  status_badge: localizedText.nullish(),
  socials: z
    .array(
      z.strictObject({
        platform: z.enum(SOCIAL_PLATFORMS),
        url: z.url(),
        handle: z.string().trim().min(1).optional(),
      }),
    )
    .min(1),
  stats: z
    .array(z.strictObject({ value: z.string().trim().min(1), label: localizedText }))
    .length(3, 'The hero shows exactly 3 stats'),
  journey: z.strictObject({ title: localizedText, intro: localizedText }),
  projects: z.strictObject({
    intro: localizedText,
    /** Filters on /projects/: a project belongs to a category when one of its tags is listed. */
    categories: z
      .array(z.strictObject({ id: slug, label: localizedText, tags: z.array(z.string().trim().min(1)).min(1) }))
      .refine((list) => new Set(list.map((c) => c.id)).size === list.length, 'Category ids must be unique')
      .default([]),
  }),
  /** The "What I do" section on the home page (T19.6): three columns, each linked to one project category. */
  services: z.strictObject({
    title: localizedText,
    statement: localizedText,
    columns: z
      .array(
        z.strictObject({
          label: localizedText,
          /** Skill group ids from skills.yaml, shown under the label. */
          skills: z.array(slug).min(1),
          /** A category id from `projects.categories`: the column links to that filter; without it, to all projects. */
          filter: slug.optional(),
        }),
      )
      .length(3, 'The services section shows exactly 3 columns'),
  }),
  contact: z.strictObject({ title: localizedText, intro: localizedText }),
}).superRefine((profile, ctx) => {
  // Kept as a refinement on the object (not a wrapper) so `profileSchema.shape` still works.
  const categoryIds = new Set(profile.projects.categories.map((category) => category.id));
  profile.services.columns.forEach((column, index) => {
    if (column.filter !== undefined && !categoryIds.has(column.filter)) {
      ctx.addIssue({
        code: 'custom',
        message: `"${column.filter}" is not a category id in projects.categories`,
        path: ['services', 'columns', index, 'filter'],
      });
    }
  });
});

export const experienceSchema = z
  .strictObject({
    id: slug,
    organization: z.string().trim().min(1),
    /** A programme of that organisation, by its name in organizations.yaml; its logo stands for this role. */
    program: z.string().trim().min(1).optional(),
    role: localizedText,
    category: z.enum(EXPERIENCE_CATEGORIES),
    location: z.string().trim().min(1),
    start: yearMonth,
    end: endDate,
    highlights: z.array(highlight).min(1, 'Add at least one highlight'),
    tags: z.array(z.string().trim().min(1)).default([]),
    ...visibility,
  })
  .refine(hasValidRange, RANGE_ERROR);

export const educationSchema = z
  .strictObject({
    id: slug,
    institution: z.string().trim().min(1),
    degree: localizedText,
    location: z.string().trim().min(1),
    start: yearMonth,
    end: endDate,
    gpa: z.string().trim().min(1).optional(),
    highlights: z.array(highlight).default([]),
    ...visibility,
  })
  .refine(hasValidRange, RANGE_ERROR);

export const trainingSchema = z
  .strictObject({
    id: slug,
    institution: z.string().trim().min(1),
    program: localizedText,
    location: z.string().trim().min(1),
    start: yearMonth,
    end: endDate,
    tags: z.array(z.string().trim().min(1)).default([]),
    highlights: z.array(highlight).default([]),
    ...visibility,
  })
  .refine(hasValidRange, RANGE_ERROR);

export const awardSchema = z.strictObject({
  id: slug,
  title: localizedText,
  /** Plain string for names that are the same in both languages; translated for e.g. ministries. */
  issuer: z.union([z.string().trim().min(1), localizedText]),
  date: yearOrYearMonth,
  rank: z.string().trim().min(1).optional(),
  ...visibility,
});

export const certificationSchema = z
  .strictObject({
    id: slug,
    name: z.string().trim().min(1),
    issuer: z.string().trim().min(1),
    issued: yearMonth,
    expires: yearMonth.optional(),
    credential_id: z.string().trim().min(1).optional(),
    url: z.url().optional(),
  })
  .refine((c) => c.expires === undefined || c.issued <= c.expires, {
    message: '`expires` must not be before `issued`',
    path: ['expires'],
  });

/** Where a paper stands (D34): only `published` has a DOI or link; the others say so next to the venue. */
export const PUBLICATION_STATUSES = ['published', 'accepted', 'submitted'] as const;

/** A DOI without its resolver, e.g. `10.61628/jsce.v7i4.2904`. */
const doi = z
  .string()
  .trim()
  .regex(/^10\.\d{4,9}\/\S+$/, 'Write the DOI without https://doi.org/, e.g. 10.1234/abc.5');

/** A paper (T17.0b, D33). Title and authors stay as published; only the status label is translated. */
export const publicationSchema = z
  .strictObject({
    id: slug,
    title: z.string().trim().min(1),
    authors: z.array(z.string().trim().min(1)).min(1),
    /** Journal or conference name. */
    venue: z.string().trim().min(1),
    /** Volume, issue, pages, e.g. "Vol. 7, No. 4". */
    details: z.string().trim().min(1).optional(),
    date: yearOrYearMonth,
    status: z.enum(PUBLICATION_STATUSES).default('published'),
    doi: doi.optional(),
    url: z.url({ protocol: /^https$/ }).optional(),
    /** Slug of the case study about the same work, linked from the paper. */
    project: slug.optional(),
    ...visibility,
  })
  .refine((p) => p.status !== 'published' || p.doi !== undefined || p.url !== undefined, {
    message: 'A published paper needs a `doi` or `url`',
    path: ['doi'],
  });

/** Added by the YAML parser (file order); never written by hand. */
const position = z.number().int().min(0);

export const skillGroupSchema = z.strictObject({
  id: slug,
  position,
  name: localizedText,
  /** Technology names stay plain strings; everyday words (languages, soft skills) can be translated. */
  items: z.array(z.union([z.string().trim().min(1), localizedText])).min(1),
  /** `show_on_cv: false` keeps a group off the general CV (two pages); CV variants pick groups by id. */
  ...visibility,
});

export const milestoneSchema = z
  .strictObject({
    id: slug,
    position,
    year,
    title: localizedText,
    subtitle: localizedText,
    ref: slug.optional(),
    /** A picture for the milestone; `src` is relative to content/ (e.g. media/x.webp). */
    image: z.strictObject({ src: z.string().trim().min(1), alt: localizedText }).optional(),
    /** A pixel icon, for milestones without a picture. */
    icon: z.enum(CATEGORY_ICON_NAMES).optional(),
  })
  .refine((m) => m.image === undefined || m.icon === undefined, {
    message: 'Use `image` or `icon`, not both',
    path: ['icon'],
  });

/**
 * An organisation named in experience, education, or trainings, with its logo. Those files keep the
 * plain name; it is matched against `names`, spelled exactly as written there.
 */
export const organizationSchema = z
  .strictObject({
    id: slug,
    names: z.array(z.string().trim().min(1)).min(1),
    /** Shown instead of the name where there is no logo and little room. */
    short: z.string().trim().min(1).optional(),
    /** Relative to content/, e.g. media/logos/x.webp. */
    logo: z.string().trim().min(1).optional(),
    /** Where the logo comes from: a web address, or `owner` for a file the site owner supplied. */
    source: z.union([z.literal('owner'), z.url({ protocol: /^https?$/ })]).optional(),
    /** The logo is detailed (a seal), so it needs the taller size even though it is nearly square. */
    tall: z.boolean().optional(),
  })
  .refine((o) => o.logo === undefined || o.source !== undefined, {
    message: 'A logo needs a `source` (the page it was taken from, or `owner`)',
    path: ['source'],
  });

export const projectSchema = z.strictObject({
  title: z.string().trim().min(1),
  summary: localizedText,
  role: localizedText,
  year,
  tags: z.array(z.string().trim().min(1)).default([]),
  metrics: z
    .array(z.strictObject({ value: z.string().trim().min(1), label: localizedText }))
    .max(3, 'Show at most 3 metrics per project')
    .default([]),
  links: z
    .strictObject({
      live: z.url().optional(),
      repo: z.url().optional(),
      demo: z.url().optional(),
    })
    .default({}),
  /**
   * Up to three pictures (D25, T17.1): a cover, a flow/architecture diagram, and a result. Paths are
   * relative to content/ (e.g. media/projects/x.webp); the build fails when a file is missing.
   */
  images: z
    .array(
      z.strictObject({
        src: z.string().trim().min(1),
        alt: localizedText,
        kind: z.enum(PROJECT_IMAGE_KINDS),
      }),
    )
    .max(3, 'Show at most 3 images per project')
    .refine((images) => new Set(images.map((i) => i.kind)).size === images.length, {
      message: 'Use each image kind (cover, diagram, result) at most once',
    })
    .default([]),
  featured: z.boolean().default(false),
  order: z.number().int().min(1).optional(),
  draft: z.boolean().default(false),
});

/**
 * Frontmatter of an Indonesian case study body, content/projects/id/<slug>.md (T9.3). The file name
 * matches the English case study; the title only labels the file in the CMS.
 */
export const projectTranslationSchema = z.strictObject({ title: z.string().trim().min(1) });

/**
 * A message someone left for the owner ("Kind words" / "Kesan & pesan", T9.4, D15). Shown only with the
 * writer's permission: `approved` is the month they agreed to it. Order on the site = order in the file.
 */
export const messageSchema = z.strictObject({
  id: slug,
  position,
  name: z.string().trim().min(1),
  role: localizedText.optional(),
  relationship: localizedText,
  message: localizedText,
  /** A public profile only (https); never e-mail, phone, or chat links. */
  link: z.url({ protocol: /^https$/ }).optional(),
  approved: yearMonth,
});

/**
 * A CV for one kind of position (T10.1, D10). It only selects and orders existing content: its own
 * role line and summary, which highlights show (by focus), the section order, and the skill groups.
 */
export const cvVariantSchema = z.strictObject({
  id: slug,
  position,
  name: localizedText,
  role: localizedText,
  summary: localizedText,
  focus: z.array(z.enum(FOCUS_AREAS)).min(1),
  sections: z
    .array(z.enum(CV_SECTIONS))
    .min(1)
    .refine((list) => new Set(list).size === list.length, 'List each section once'),
  /** Skill group ids in display order; the general CV's groups (`show_on_cv`) when left out. */
  skills: z
    .array(slug)
    .min(1)
    .refine((list) => new Set(list).size === list.length, 'List each skill group once')
    .optional(),
  /** Case study slugs for the "Selected projects" section (T16.5, D32), in display order. */
  projects: z
    .array(slug)
    .min(1)
    .max(4, 'Show at most 4 projects on a CV')
    .refine((list) => new Set(list).size === list.length, 'List each project once')
    .optional(),
}).refine((variant) => variant.sections.includes('projects') === (variant.projects !== undefined), {
  message: 'List `projects` exactly when `sections` includes "projects"',
  path: ['projects'],
});

export type Profile = z.infer<typeof profileSchema>;
export type Experience = z.infer<typeof experienceSchema>;
export type Education = z.infer<typeof educationSchema>;
export type Training = z.infer<typeof trainingSchema>;
export type Award = z.infer<typeof awardSchema>;
export type Certification = z.infer<typeof certificationSchema>;
export type Publication = z.infer<typeof publicationSchema>;
export type PublicationStatus = (typeof PUBLICATION_STATUSES)[number];
export type SkillGroup = z.infer<typeof skillGroupSchema>;
export type Milestone = z.infer<typeof milestoneSchema>;
export type Organization = z.infer<typeof organizationSchema>;
export type Project = z.infer<typeof projectSchema>;
export type Message = z.infer<typeof messageSchema>;
export type Highlight = z.infer<typeof highlight>;
export type CvVariant = z.infer<typeof cvVariantSchema>;
export type FocusArea = (typeof FOCUS_AREAS)[number];
export type CvSection = (typeof CV_SECTIONS)[number];
export type SocialPlatform = (typeof SOCIAL_PLATFORMS)[number];
export type ExperienceCategory = (typeof EXPERIENCE_CATEGORIES)[number];
