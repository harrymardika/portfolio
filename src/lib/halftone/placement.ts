/** Where the picture sits inside its container, in CSS px. The static <img> fallback mirrors `photo`. */
import type { Tone } from './level';

export interface Rect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export interface Box {
  readonly width: number;
  readonly height: number;
}

const WIDE = 1024;
/** Where the middle of the figure sits in the 2:1 picture of the photo, as a share of its width. */
const FIGURE = 0.68;

/** The 2:1 picture covering the box, its figure at the same share of the width (in the middle on a phone). */
export function cover(mapAspect: number, box: Box): Rect {
  const height = Math.max(box.height, box.width / mapAspect);
  const width = height * mapAspect;
  const at = box.width >= WIDE ? FIGURE : 0.5;
  return {
    x: Math.min(0, Math.max(box.width - width, at * box.width - FIGURE * width)),
    y: 0,
    width,
    height,
  };
}

/** `mapAspect` is width / height of the picture. */
export function placement(mapAspect: number, box: Box, tone: Tone): Rect {
  const wide = box.width >= WIDE;
  if (tone === 'photo' && mapAspect > 1.5) return cover(mapAspect, box);
  if (tone === 'photo') {
    if (wide) {
      const height = Math.max(0, box.height - 64);
      const width = height * mapAspect;
      return { x: box.width * 0.52 - width / 2, y: 64, width, height };
    }
    const width = Math.min(1.15 * box.width, 0.72 * box.height * mapAspect);
    return { x: (box.width - width) / 2, y: 64, width, height: width / mapAspect };
  }
  // Ink pictures cover the whole box, centred.
  const height = Math.max(box.height, box.width / mapAspect);
  const width = height * mapAspect;
  return { x: (box.width - width) / 2, y: (box.height - height) / 2, width, height };
}
