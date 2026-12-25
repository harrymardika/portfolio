/**
 * What makes a still picture move like film (T21.11): it drifts and zooms slowly under the fixed grid of
 * dots, leans towards the pointer, and a wave of light runs across it.
 */
import type { Rect } from './placement';

export interface Pose {
  /** Seconds of motion so far; stands still while paused. */
  readonly time: number;
  /** Where the pointer pulls the picture, -1..1 on both axes. */
  readonly x: number;
  readonly y: number;
}

/** Px the picture moves away from the pointer at the edge of the screen. */
const LEAN = 26;
const DRIFT = 16;
const SCALE = 1.08;
const ZOOM = 0.04;
/** Share of the extra height that goes above the picture, so its foot never leaves the bottom edge. */
const LIFT = 0.3;

/** `rect` as it is at this moment. */
export function moved(rect: Rect, { time, x, y }: Pose): Rect {
  const scale = SCALE + ZOOM * Math.sin(time * 0.45);
  const width = rect.width * scale;
  const height = rect.height * scale;
  return {
    x: rect.x - (width - rect.width) / 2 + DRIFT * Math.sin(time * 0.6) - LEAN * x,
    y: rect.y - (height - rect.height) * LIFT - (LEAN / 2) * Math.max(0, y),
    width,
    height,
  };
}

const EASE_MS = 420;

/** Moves `value` towards `target` over `dt` ms and lands on it exactly. */
export function ease(value: number, target: number, dt: number): number {
  const next = target + (value - target) * Math.exp(-dt / EASE_MS);
  return Math.abs(next - target) < 0.002 ? target : next;
}

/** How strongly the light changes dots of the picture and the faint dots around it. */
const PICTURE_LIGHT = 0.16;
const AMBIENT_LIGHT = 0.75;

/**
 * Adds the wave and the faint dots of `ambient` to `levels`, in place. Two crossing sine waves; both are
 * sums over the column and the row, so only one sine per column and per row is needed.
 */
export function light(levels: Float32Array, ambient: Float32Array, cols: number, time: number): void {
  const rows = cols > 0 ? levels.length / cols : 0;
  const wave = (at: number, length: number, speed: number): [number, number] => [
    Math.sin(at / length - time * speed),
    Math.cos(at / length - time * speed),
  ];
  const across = Array.from({ length: cols }, (_, col) => wave(col, 13, 1.5));
  for (let row = 0; row < rows; row++) {
    const [sin, cos] = wave(row, 9, 0.7);
    for (let col = 0; col < cols; col++) {
      const [s, c] = across[col] ?? [0, 0];
      const i = row * cols + col;
      const level = levels[i] ?? 0;
      const swing = s * cos + c * sin;
      levels[i] =
        level > 0
          ? Math.min(1, level * (1 + PICTURE_LIGHT * swing))
          : (ambient[i] ?? 0) * (1 + AMBIENT_LIGHT * swing);
    }
  }
}
