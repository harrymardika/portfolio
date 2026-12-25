/**
 * Runs the halftone picture: motion, frame cycle, transition, and scroll. The picture moves for as
 * long as it is on screen; paused, an animation frame is only requested while something else changes. The
 * caller must offer a pause button (WCAG 2.2.2) and must not create a player for prefers-reduced-motion.
 */
import { frameLoader, type Frame } from './frames';
import type { HalftoneMap } from './level';
import { placement, type Rect } from './placement';
import { ease, type Pose } from './pose';
import { createScene, type Change } from './scene';
import { watch } from './watch';

const INTERVAL = 3200;
const CHANGE_MS = 700;
const FRAME_MS = 1000 / 30;

export interface PlayerOptions {
  frames: readonly Frame[];
  /** Areas with text, relative to `stage` (or the container without one). */
  quiet?: () => Rect[];
  place?: typeof placement;
  interval?: number;
  /** The section the picture fills. It dissolves along the lower edge of this section as the page scrolls. */
  stage?: HTMLElement;
  /** The picture does not change to another one before this settles. Separate from `paused`. */
  holdUntil?: Promise<unknown>;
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
  let pose: Pose = { time: 0, x: 0, y: 0 };

  /** The picture stands still behind the intro loader. */
  const moving = (): boolean => active && !paused && !held;

  const move = (dt: number): void => {
    const box = container.getBoundingClientRect();
    const pull = (at: number, from: number, size: number): number =>
      hovering && size > 0 ? Math.max(-1, Math.min(1, ((at - from) / size) * 2 - 1)) : 0;
    pose = {
      time: pose.time + dt / 1000,
      x: ease(pose.x, pull(client.x, box.left, box.width), dt),
      y: ease(pose.y, pull(client.y, box.top, box.height), dt),
    };
  };

  const paint = (): void => {
    if (!scene || !map) return;
    const box = (options.stage ?? container).getBoundingClientRect();
    const stage = { height: box.height, scrolled: options.stage ? Math.max(0, -box.top) : 0 };
    if (!scene.draw(map, change, stage, pose) || ready) return;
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
    if (change) {
      change.progress += dt / CHANGE_MS;
      if (change.progress >= 1) finishChange();
    }
    if (moving()) move(dt);
    paint();
    if (!change) schedule();
    if (change || moving()) request();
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
    ? watch(container, options.stage ?? container, {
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
            // The canvas stays on the screen: after a jump down the page the picture has to go with its stage.
            if (options.stage) paint();
          }
        },
        scroll: options.stage ? request : null,
        pointer(position) {
          hovering = position !== null;
          if (position) client = position;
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
    request();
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
      request();
      schedule();
    },
    get paused() {
      return paused;
    },
    destroy,
  };
}
