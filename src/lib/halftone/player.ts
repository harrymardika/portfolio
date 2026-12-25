/**
 * Runs the halftone picture: frame cycle, transition, pointer, and scroll. An animation frame is only
 * requested while something changes; between frame changes a timer waits. The caller must not create a
 * player for prefers-reduced-motion.
 */
import { ease } from './disturb';
import { frameLoader, type Frame } from './frames';
import type { HalftoneMap } from './level';
import { placement, type Rect } from './placement';
import { createScene, type Change } from './scene';
import { watch } from './watch';

const INTERVAL = 5000;
const CHANGE_MS = 700;
const FRAME_MS = 1000 / 30;

export interface PlayerOptions {
  frames: readonly Frame[];
  /** Areas with text, relative to the container. */
  quiet?: () => Rect[];
  place?: typeof placement;
  interval?: number;
  dissolve?: boolean;
  /** The picture does not change to another one before this settles. Separate from `paused`. */
  holdUntil?: Promise<unknown>;
  cursorTarget?: HTMLElement;
  onReady?: () => void;
  onError?: () => void;
}

export interface Player {
  pause(): void;
  play(): void;
  readonly paused: boolean;
  destroy(): void;
}

export function createPlayer(container: HTMLElement, options: PlayerOptions): Player {
  const { frames, interval = INTERVAL, onReady, onError } = options;
  const load = frameLoader(frames);
  const scene = createScene(container, options.quiet, options.place ?? placement);

  let map: HalftoneMap | null = null;
  let change: Change | null = null;
  let index = 0;
  let switches = 0;
  let loading = false;
  let active = false;
  let paused = false;
  let destroyed = false;
  let ready = false;
  let held = options.holdUntil !== undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let raf = 0;
  let last = 0;
  let client = { x: 0, y: 0 };
  let hovering = false;
  const pointer = { x: 0, y: 0, strength: 0 };

  const paint = (): void => {
    if (!scene || !map) return;
    if (pointer.strength > 0) {
      const box = scene.canvas.getBoundingClientRect();
      pointer.x = client.x - box.left;
      pointer.y = client.y - box.top;
    }
    const scrolled = options.dissolve ? Math.max(0, -container.getBoundingClientRect().top) : 0;
    if (!scene.draw(map, change, pointer, scrolled) || ready) return;
    ready = true;
    onReady?.();
  };

  const request = (): void => {
    if (raf === 0 && active && !destroyed) raf = requestAnimationFrame(tick);
  };

  const finishChange = (): void => {
    if (!change) return;
    map = change.to;
    change = null;
  };

  const tick = (now: number): void => {
    raf = 0;
    // 1 ms of slack, so a 60 Hz screen gives every second frame.
    if (now - last < FRAME_MS - 1) return request();
    // After a rest the first step counts as one frame.
    const dt = Math.min(now - last, FRAME_MS * 2);
    last = now;
    const target = hovering ? 1 : 0;
    pointer.strength = ease(pointer.strength, target, dt);
    if (change) {
      change.progress += dt / CHANGE_MS;
      if (change.progress >= 1) finishChange();
    }
    paint();
    if (change || pointer.strength !== target) request();
    else schedule();
  };

  const stopTimer = (): void => {
    clearTimeout(timer);
    timer = undefined;
  };

  const schedule = (): void => {
    if (held || timer !== undefined || loading || change || !map) return;
    if (!active || paused || destroyed || frames.length < 2) return;
    timer = setTimeout(() => void advance(), interval);
  };

  /** Starts the change to the next frame that loads. */
  const advance = async (): Promise<void> => {
    timer = undefined;
    loading = true;
    for (let step = 1; step < frames.length; step++) {
      const next = (index + step) % frames.length;
      const to = await load(next);
      if (destroyed) return;
      if (!to) continue;
      if (active && !paused) {
        index = next;
        change = { to, progress: 0, seed: ++switches };
        request();
        // Fetch the frame after this one before it is needed.
        void load((next + 1) % frames.length);
      }
      break;
    }
    loading = false;
    schedule();
  };

  const stop = scene
    ? watch(container, options.cursorTarget ?? container, {
        layout() {
          scene.measure();
          // Resizing clears the canvas, so draw again at once.
          paint();
        },
        active(value) {
          active = value;
          if (value) {
            request();
            schedule();
          } else {
            cancelAnimationFrame(raf);
            raf = 0;
            stopTimer();
          }
        },
        scroll: options.dissolve ? request : null,
        pointer(position) {
          hovering = position !== null;
          if (position) client = position;
          request();
        },
      })
    : null;

  const destroy = (): void => {
    if (destroyed) return;
    destroyed = true;
    stopTimer();
    cancelAnimationFrame(raf);
    stop?.();
    scene?.canvas.remove();
  };

  const fail = (): void => {
    if (destroyed) return;
    destroy();
    onError?.();
  };

  const release = (): void => {
    held = false;
    schedule();
  };
  void options.holdUntil?.then(release, release);

  scene?.measure();
  void load(0).then((first) => {
    if (destroyed) return;
    if (!scene || !first) return fail();
    map = first;
    paint();
    schedule();
    if (frames.length > 1) void load(1);
  });

  return {
    pause() {
      paused = true;
      stopTimer();
      if (change) {
        finishChange();
        paint();
      }
    },
    play() {
      paused = false;
      schedule();
    },
    get paused() {
      return paused;
    },
    destroy,
  };
}
