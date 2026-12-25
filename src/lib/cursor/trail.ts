/**
 * Trail of halftone dots behind the pointer, on every page (T21.12). Dots of a fixed grid light up where the
 * pointer passes and die out within a second. Only for a fine pointer without reduced motion (env.ts); an
 * animation frame is only requested while a dot is lit.
 */
import { CELL } from '@/lib/halftone/grid';
import { hash, smooth } from '@/lib/halftone/hash';
import { FINE_POINTER, REDUCED_MOTION } from '@/lib/motion/env';

/** Px around the path of the pointer that light up. */
export const RADIUS = 58;
const FADE_MS = 420;
const MIN_HEAT = 0.05;
/** Largest dot, as a share of the cell. */
const MAX_DOT = 0.92;

/** Lights the cells around (x, y); a cell keeps the highest heat it was given. */
export function splat(heat: Float32Array, cols: number, x: number, y: number): void {
  const rows = cols > 0 ? heat.length / cols : 0;
  const from = (at: number): number => Math.max(0, Math.floor((at - RADIUS) / CELL));
  const to = (at: number, end: number): number => Math.min(end, Math.ceil((at + RADIUS) / CELL));
  for (let row = from(y); row < to(y, rows); row++) {
    for (let col = from(x); col < to(x, cols); col++) {
      const distance = Math.hypot((col + 0.5) * CELL - x, (row + 0.5) * CELL - y);
      if (distance >= RADIUS) continue;
      // Uneven dots, so the edge looks like film grain and not like a disc.
      const value = smooth(1 - distance / RADIUS) * (0.65 + 0.35 * hash(col, row, 21));
      const i = row * cols + col;
      heat[i] = Math.max(heat[i] ?? 0, value);
    }
  }
}

/** Cools every cell by `dt` ms; true while one is still lit. */
export function cool(heat: Float32Array, dt: number): boolean {
  const keep = Math.exp(-dt / FADE_MS);
  let lit = false;
  for (let i = 0; i < heat.length; i++) {
    const value = heat[i] ?? 0;
    if (value === 0) continue;
    const next = value * keep;
    heat[i] = next < MIN_HEAT ? 0 : next;
    if (next >= MIN_HEAT) lit = true;
  }
  return lit;
}

export function initCursorTrail(canvas: HTMLCanvasElement): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const reduced = window.matchMedia(REDUCED_MOTION);
  const stage = document.querySelector('[data-hero]');
  const texts = document.querySelectorAll('[data-hero-quiet]');
  let heat = new Float32Array(0);
  let cols = 0;
  let frame = 0;
  let last = 0;
  let from: { x: number; y: number } | null = null;

  const stop = (): void => {
    cancelAnimationFrame(frame);
    frame = 0;
    from = null;
    heat.fill(0);
    canvas.hidden = true;
  };

  const start = (): void => {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(window.innerWidth * ratio);
    canvas.height = Math.round(window.innerHeight * ratio);
    ctx.scale(ratio, ratio);
    cols = Math.ceil(window.innerWidth / CELL);
    heat = new Float32Array(cols * Math.ceil(window.innerHeight / CELL));
    canvas.hidden = false;
    last = performance.now();
  };

  const draw = (now: number): void => {
    if (!cool(heat, Math.max(0, now - last))) return stop();
    last = now;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    ctx.beginPath();
    heat.forEach((value, i) => {
      if (value === 0) return;
      const radius = (Math.min(1, value * 1.5) * CELL * MAX_DOT) / 2;
      const x = ((i % cols) + 0.5) * CELL;
      const y = (Math.floor(i / cols) + 0.5) * CELL;
      ctx.moveTo(x + radius, y);
      ctx.arc(x, y, radius, 0, Math.PI * 2);
    });
    ctx.fill();
    // Dots on the first screen have the colour of its text, so they stay out of the text blocks.
    texts.forEach((text) => {
      const box = text.getBoundingClientRect();
      ctx.clearRect(box.x, box.y, box.width, box.height);
    });
    frame = requestAnimationFrame(draw);
  };

  window.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType === 'touch' || reduced.matches || !window.matchMedia(FINE_POINTER).matches)
        return;
      if (document.documentElement.hasAttribute('data-loader')) return;
      if (frame === 0) start();
      // By position, not by event target: the panel and the menu pill float over the first screen.
      canvas.toggleAttribute('data-on-stage', (stage?.getBoundingClientRect().bottom ?? 0) > event.clientY);
      ctx.fillStyle = getComputedStyle(canvas).color;
      const to = { x: event.clientX, y: event.clientY };
      const origin = from ?? to;
      // A fast pointer skips pixels between two events: fill the way in between.
      const steps = Math.max(1, Math.ceil(Math.hypot(to.x - origin.x, to.y - origin.y) / (RADIUS / 3)));
      for (let step = 1; step <= steps; step++) {
        const t = step / steps;
        splat(heat, cols, origin.x + (to.x - origin.x) * t, origin.y + (to.y - origin.y) * t);
      }
      from = to;
      if (frame === 0) frame = requestAnimationFrame(draw);
    },
    { passive: true },
  );
  // Coming back on another side must not draw a line across the page.
  document.documentElement.addEventListener('pointerleave', () => (from = null));
  window.addEventListener('resize', stop);
  reduced.addEventListener('change', stop);
}
