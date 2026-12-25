/** The canvas and everything measured from the page: size, theme, colour, quiet areas, dot levels. */
import { CELL as cell, sample } from './grid';
import { hash, smooth } from './hash';
import type { HalftoneMap, Theme } from './level';
import type { placement, Rect } from './placement';
import { light, moved, type Pose } from './pose';
import { bucketFor, quietAlpha } from './quiet';
import { bandRow, render } from './render';
import { transition } from './transition';

/** Faint dots in the empty cells, so every frame fills the screen: value noise with knots 8 cells apart. */
const AMBIENT_MIN = 0.1;
const AMBIENT_SPREAD = 0.24;
const AMBIENT_CELLS = 8;

function ambientField(cols: number, rows: number, seed: number): Float32Array {
  const levels = new Float32Array(cols * rows);
  for (let i = 0; i < levels.length; i++) {
    const x = (i % cols) / AMBIENT_CELLS;
    const y = Math.floor(i / cols) / AMBIENT_CELLS;
    const col = Math.floor(x);
    const row = Math.floor(y);
    const u = smooth(x - col);
    const top = hash(col, row, seed) * (1 - u) + hash(col + 1, row, seed) * u;
    const bottom = hash(col, row + 1, seed) * (1 - u) + hash(col + 1, row + 1, seed) * u;
    const v = smooth(y - row);
    levels[i] = AMBIENT_MIN + AMBIENT_SPREAD * (top * (1 - v) + bottom * v);
  }
  return levels;
}

/** One picture on the grid: its levels at `pose`, and the faint dots around it. */
interface Layer {
  levels: Float32Array;
  ambient: Float32Array;
  pose: Pose | null;
}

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
  draw(map: HalftoneMap, change: Change | null, scrolled: number, pose: Pose): boolean;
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
  // The intact picture, kept so that a scroll step only has to draw the dots at the front again.
  const base = document.createElement('canvas');
  const baseCtx = base.getContext('2d');
  let based: Layer | null = null;
  let drawn: Pose | null = null;
  let dpr = 1;
  const seeds = new Map<HalftoneMap, number>();

  let width = 0;
  let height = 0;
  let cols = 0;
  let rows = 0;
  let theme: Theme = 'dark';
  let colour = '';
  let quiet: Rect[] = [];
  let buckets = new Uint8Array(0);
  let mixed = new Float32Array(0);
  const cache = new Map<HalftoneMap, Layer>();

  const layerFor = (map: HalftoneMap, pose: Pose): Layer => {
    let layer = cache.get(map);
    if (!layer) {
      const seed = seeds.get(map) ?? seeds.size;
      seeds.set(map, seed);
      layer = {
        levels: new Float32Array(cols * rows),
        ambient: ambientField(cols, rows, seed),
        pose: null,
      };
      cache.set(map, layer);
    }
    const old = layer.pose;
    if (old?.time !== pose.time || old.x !== pose.x || old.y !== pose.y) {
      const rect = moved(place(map.width / map.height, { width, height }, map.tone), pose);
      sample(map, rect, cols, rows, cell, theme, layer.levels);
      light(layer.levels, layer.ambient, cols, pose.time);
      layer.pose = pose;
      if (based === layer) based = null;
    }
    return layer;
  };

  return {
    canvas,
    measure() {
      ({ width, height } = container.getBoundingClientRect());
      dpr = Math.min(window.devicePixelRatio || 1, 2);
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
      base.width = canvas.width;
      base.height = canvas.height;
      baseCtx?.setTransform(dpr, 0, 0, dpr, 0, 0);
      based = null;
    },
    draw(map, change, scrolled, pose) {
      if (cols === 0 || rows === 0) return false;
      const layer = layerFor(map, pose);
      let { levels } = layer;
      if (change) {
        transition(levels, layerFor(change.to, pose).levels, mixed, cols, change.progress, change.seed);
        levels = mixed;
      }
      const picture = { levels, cols, cell, width, height, colour, buckets, scrolled };
      // Only a picture that stands still while the page scrolls can reuse the kept one.
      const still = drawn === pose;
      drawn = pose;
      if (!baseCtx || change || !still || scrolled <= 0) {
        render(ctx, picture);
        return true;
      }
      if (based !== layer) {
        render(baseCtx, { ...picture, scrolled: 0 });
        based = layer;
      }
      const row = bandRow(height, scrolled, cell);
      render(ctx, picture, row);
      const kept = Math.min(canvas.height, Math.round(row * cell * dpr));
      if (kept > 0) ctx.drawImage(base, 0, 0, base.width, kept, 0, 0, base.width / dpr, kept / dpr);
      return true;
    },
  };
}
