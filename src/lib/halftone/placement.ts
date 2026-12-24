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

/** `mapAspect` is width / height of the picture. */
export function placement(mapAspect: number, box: Box, tone: Tone): Rect {
  const wide = box.width >= WIDE;
  if (tone === 'photo') {
    if (wide) {
      const height = Math.max(0, box.height - 64);
      const width = height * mapAspect;
      return { x: box.width * 0.52 - width / 2, y: 64, width, height };
    }
    const width = Math.min(1.15 * box.width, 0.72 * box.height * mapAspect);
    return { x: (box.width - width) / 2, y: 64, width, height: width / mapAspect };
  }
  if (wide) {
    // Right of the middle, but clear of the panel in the top right corner.
    const width = Math.min(0.5 * box.width, 0.68 * box.height * mapAspect);
    return { x: box.width * 0.56 - width / 2, y: 104, width, height: width / mapAspect };
  }
  const width = 1.1 * box.width;
  return { x: (box.width - width) / 2, y: 112, width, height: width / mapAspect };
}
