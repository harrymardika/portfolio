/** The canvas and everything measured from the page: size, theme, colour, quiet areas, dot levels. */
import { CELL as cell, sample } from './grid';
import type { HalftoneMap, Theme } from './level';
import type { placement, Rect } from './placement';
import { bucketFor, quietAlpha } from './quiet';
import { render, type Picture } from './render';
import { transition } from './transition';

export interface Change {
  to: HalftoneMap;
  progress: number;
  seed: number;
}

export interface Scene {
  readonly canvas: HTMLCanvasElement;
  /** Sizes the canvas and reads the page again; call on resize and theme change. */
  measure(): void;
  /** Draws `map`, or a step of the change from it. False when there is nothing to draw on yet. */
  draw(map: HalftoneMap, change: Change | null, pointer: Picture['pointer'], scrolled: number): boolean;
}

export function createScene(
  container: HTMLElement,
  quietRects: (() => Rect[]) | undefined,
  place: typeof placement,
): Scene | null {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.className = 'absolute inset-0 size-full text-fg';
  canvas.style.pointerEvents = 'none';
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  container.append(canvas);

  let width = 0;
  let height = 0;
  let cols = 0;
  let rows = 0;
  let theme: Theme = 'dark';
  let colour = '';
  let quiet: Rect[] = [];
  let buckets = new Uint8Array(0);
  let mixed = new Float32Array(0);
  const cache = new Map<HalftoneMap, Float32Array>();

  const levelsFor = (map: HalftoneMap): Float32Array => {
    let levels = cache.get(map);
    if (!levels) {
      const rect = place(map.width / map.height, { width, height }, map.tone);
      levels = sample(map, rect, cols, rows, cell, theme);
      cache.set(map, levels);
    }
    return levels;
  };

  return {
    canvas,
    measure() {
      ({ width, height } = container.getBoundingClientRect());
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(width / cell);
      rows = Math.ceil(height / cell);
      theme = document.documentElement.dataset['theme'] === 'light' ? 'light' : 'dark';
      colour = getComputedStyle(canvas).color;
      quiet = quietRects?.() ?? [];
      buckets = new Uint8Array(cols * rows);
      for (let i = 0; i < buckets.length; i++) {
        const x = ((i % cols) + 0.5) * cell;
        const y = (Math.floor(i / cols) + 0.5) * cell;
        buckets[i] = bucketFor(quietAlpha(x, y, quiet));
      }
      mixed = new Float32Array(cols * rows);
      cache.clear();
    },
    draw(map, change, pointer, scrolled) {
      if (cols === 0 || rows === 0) return false;
      let levels = levelsFor(map);
      if (change) {
        transition(levels, levelsFor(change.to), mixed, cols, change.progress, change.seed);
        levels = mixed;
      }
      render(ctx, { levels, cols, cell, width, height, colour, quiet, buckets, pointer, scrolled });
      return true;
    },
  };
}
