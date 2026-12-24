/**
 * The one list of halftone sources (T19.5). To change a picture, edit this file (or replace the
 * image) and run `bun scripts/generate-halftone.ts`; the outputs in src/assets/halftone/ are committed.
 */
import type { Tone } from './level';

/** Part of a source picture, as fractions 0..1 of its width and height. */
export interface Crop {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export interface HalftoneSource {
  readonly id: 'profile' | 'aksara' | 'stocks';
  /** Relative to the repository root. */
  readonly path: string;
  readonly tone: Tone;
  /** Map size, one pixel per cell. */
  readonly width: number;
  readonly height: number;
  readonly crop: Crop;
  /** Ink pictures: everything above this fraction of the height stays empty (small header text). */
  readonly clearAbove?: number;
}

const PHOTO = 'content/media/profile.jpg';
const FULL: Crop = { x: 0, y: 0, width: 1, height: 1 };

/** In hero order. The first entry is the owner's photo, which also feeds the static stills. */
export const HALFTONE_SOURCES = [
  {
    id: 'profile',
    path: PHOTO,
    tone: 'photo',
    width: 128,
    height: 160,
    // Head and shoulders, 4:5, a little air above the hair.
    crop: { x: 0.19, y: 0.008, width: 0.62, height: 0.775 },
  },
  {
    id: 'aksara',
    path: 'content/media/projects/aksara-jawa-yolo/cover.webp',
    tone: 'ink',
    width: 160,
    height: 107,
    crop: FULL,
    clearAbove: 0.15,
  },
  {
    id: 'stocks',
    path: 'content/media/projects/bca-stock-lstm/cover.webp',
    tone: 'ink',
    width: 160,
    height: 107,
    crop: FULL,
    clearAbove: 0.15,
  },
] as const satisfies readonly HalftoneSource[];

/** Tuning of the photo; revisit when the photo changes. */
export const PHOTO_SETTINGS = {
  /** Colour distance (0..441) from the corner colour that still counts as background. */
  keyTolerance: 28,
  /** Source pixels trimmed from the figure's edge, so no background colour is left around it. */
  keyErode: 3,
  /** Share of figure cells clipped to black and to white. */
  blackPoint: 0.01,
  whitePoint: 0.015,
  gamma: 1.05,
  /** How far a cell leans towards its darkest pixels, so thin rims and eyes survive. */
  keepDarkLines: 0.4,
  /** Unsharp mask on the cell grid: keeps glasses, eyes, and mouth at this resolution. */
  sharpen: 0.7,
  /** Wider local contrast: brings out lapels, hairline, and hair texture. */
  clarity: 0.85,
  /** Raises the darkest tones (hair, suit) without touching the highlights. */
  shadowLift: 0.2,
} as const;

/** Ink pictures: contrast against their own background colour. */
export const INK_SETTINGS = {
  /** Contrast (0..1) under this is background, such as the faint dot grid of the covers. */
  threshold: 0.14,
  /** Below 1 lifts thin lines, which cover only part of a cell. */
  gamma: 0.65,
} as const;

export type StillVariant = 'hero' | 'panel' | 'wide';

export interface StillSpec {
  readonly width: number;
  readonly height: number;
  /** Cell size at 1x, in CSS pixels. */
  readonly cell: number;
  readonly scales: readonly (1 | 2)[];
  readonly crop: Crop;
  /** Where the middle of the figure sits, as a fraction of the still's width. */
  readonly centre: number;
}

/** Static images of the photo, for no-JavaScript and reduced-motion visitors. */
export const HALFTONE_STILLS: Readonly<Record<StillVariant, StillSpec>> = {
  hero: {
    width: 640,
    height: 800,
    cell: 6,
    scales: [1],
    crop: HALFTONE_SOURCES[0].crop,
    centre: 0.5,
  },
  panel: {
    width: 136,
    height: 200,
    cell: 2,
    scales: [1, 2],
    crop: { x: 0.195, y: 0.008, width: 0.6, height: 0.882 },
    centre: 0.5,
  },
  wide: {
    width: 1440,
    height: 720,
    cell: 6,
    scales: [1],
    // The full width, so the shoulders end naturally inside the picture.
    crop: { x: 0, y: 0.008, width: 1, height: 0.9 },
    centre: 0.68,
  },
};
