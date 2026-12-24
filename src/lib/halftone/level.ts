/**
 * Shared contract of the halftone system (docs/13-v2-fidelity.md, T19.5): the map format and the one
 * rule that turns a map value into a dot size. Used by the build script and by the canvas.
 */

/** `photo`: values are luminance, inverted on light backgrounds. `ink`: values are already ink density. */
export type Tone = 'photo' | 'ink';
export type Theme = 'dark' | 'light';

/** One byte per cell, row by row. 0 means background (no dot); 1..255 belongs to the picture. */
export interface HalftoneMap {
  readonly width: number;
  readonly height: number;
  readonly data: Uint8Array;
  readonly tone: Tone;
}

/** Smallest dot inside a figure, so dark hair on a dark page still has a silhouette. */
export const PHOTO_FLOOR = 0.16;
/** Dot diameter at level 1, as a share of the cell. */
export const MAX_DOT = 1;

/** Dot size 0..1 for a map value on the given theme. */
export function dotLevel(value: number, tone: Tone, theme: Theme): number {
  if (value <= 0) return 0;
  const v = Math.min(value, 255) / 255;
  if (tone === 'ink') return v;
  const lit = theme === 'dark' ? v : 1 - v;
  return PHOTO_FLOOR + (1 - PHOTO_FLOOR) * lit;
}
