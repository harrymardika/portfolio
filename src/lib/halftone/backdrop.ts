/**
 * The picture that stays fixed on screen behind "What I do" (docs/14-v2.2-motion-visuals.md, T21.3).
 * Only the two edges of the zone move as the page scrolls: dots shrink to nothing across them.
 */
import { frameLoader } from './frames';
import { BACKDROP_EDGE, frontScale } from './front';
import { CELL, sample } from './grid';
import { type HalftoneMap, MAX_DOT, type Theme } from './level';
import type { Rect } from './placement';
import { BACKDROP_ALPHA } from './quiet';

const MIN_LEVEL = 0.06;
/** Px inside an edge from which every dot has its full size. */
const REACH = BACKDROP_EDGE.feather + 2 * BACKDROP_EDGE.ragged;
/** Where the middle of the figure sits in the map, as a share of its width. */
const CENTRE = 0.68;

/** Dot size 0..1 at screen position `y` for a zone from `top` to `bottom`; 0 outside it. */
export function backdropScale(col: number, row: number, y: number, top: number, bottom: number): number {
  const { ragged } = BACKDROP_EDGE;
  return Math.min(
    frontScale(col, row, y - top - ragged, BACKDROP_EDGE, 1),
    frontScale(col, row, bottom - y - ragged, BACKDROP_EDGE, 2),
  );
}

/** The 2:1 picture covering the screen, the figure kept at the same share of the width. */
function cover(width: number, height: number): Rect {
  const h = Math.max(height, width / 2);
  return { x: CENTRE * (width - 2 * h), y: 0, width: 2 * h, height: h };
}

export function initBackdrop(canvas: HTMLCanvasElement, zone: HTMLElement): () => void {
  const ctx = canvas.getContext('2d');
  const base = document.createElement('canvas');
  const baseCtx = base.getContext('2d');
  if (!ctx || !baseCtx) return () => {};

  const load = frameLoader([{ url: canvas.dataset['map'] ?? '', tone: 'photo' }]);
  const controller = new AbortController();
  let map: HalftoneMap | null = null;
  let levels: Float32Array = new Float32Array(0);
  let cols = 0;
  let rows = 0;
  let ratio = 1;
  let colour = '';
  let alpha = 0;
  let near = false;
  let painted = false;
  let frame = 0;

  const addDot = (path: Path2D, col: number, row: number, scale: number): void => {
    const level = levels[row * cols + col] ?? 0;
    if (level < MIN_LEVEL || scale <= 0) return;
    const radius = (level * scale * CELL * MAX_DOT) / 2;
    const x = (col + 0.5) * CELL;
    const y = (row + 0.5) * CELL;
    // Tiny dots look the same as squares of equal area, which are much cheaper.
    if (radius < 1.2) {
      const side = radius * 1.77;
      path.rect(x - side / 2, y - side / 2, side, side);
    } else {
      path.moveTo(x + radius, y);
      path.arc(x, y, radius, 0, Math.PI * 2);
    }
  };

  const fill = (target: CanvasRenderingContext2D, path: Path2D): void => {
    target.setTransform(ratio, 0, 0, ratio, 0, 0);
    target.globalAlpha = alpha;
    target.fillStyle = colour;
    target.fill(path);
    target.globalAlpha = 1;
  };

  /** Everything that does not depend on the scroll position: levels and the full picture. */
  const build = (): void => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!map || width === 0 || height === 0) return;
    ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = base.width = Math.round(width * ratio);
    canvas.height = base.height = Math.round(height * ratio);
    cols = Math.ceil(width / CELL);
    rows = Math.ceil(height / CELL);
    const theme: Theme = document.documentElement.dataset['theme'] === 'light' ? 'light' : 'dark';
    levels = sample(map, cover(width, height), cols, rows, CELL, theme);
    colour = getComputedStyle(canvas).color;
    alpha = BACKDROP_ALPHA[theme];
    const path = new Path2D();
    for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) addDot(path, col, row, 1);
    fill(baseCtx, path);
  };

  const draw = (): void => {
    frame = 0;
    if (cols === 0) return;
    const { top, bottom } = zone.getBoundingClientRect();
    const visible = bottom > 0 && top < canvas.clientHeight;
    if (!visible && !painted) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    painted = visible;
    if (!visible) return;

    // Rows touching the zone, and among them those far enough from both edges to be copied whole.
    const clampRow = (row: number): number => Math.min(rows, Math.max(0, row));
    const first = clampRow(Math.floor(top / CELL));
    const end = clampRow(Math.ceil(bottom / CELL));
    const fullFrom = Math.min(end, Math.max(first, Math.ceil((top + REACH) / CELL - 0.5)));
    const fullEnd = Math.max(fullFrom, Math.min(end, Math.floor((bottom - REACH) / CELL - 0.5) + 1));

    const from = Math.round(fullFrom * CELL * ratio);
    const size = Math.min(canvas.height, Math.round(fullEnd * CELL * ratio)) - from;
    if (size > 0) ctx.drawImage(base, 0, from, base.width, size, 0, from, base.width, size);

    const path = new Path2D();
    for (let row = first; row < end; row++) {
      if (row === fullFrom) row = fullEnd;
      if (row >= end) break;
      const y = (row + 0.5) * CELL;
      for (let col = 0; col < cols; col++) addDot(path, col, row, backdropScale(col, row, y, top, bottom));
    }
    fill(ctx, path);
  };

  const schedule = (): void => {
    frame ||= requestAnimationFrame(draw);
  };

  const rebuild = (): void => {
    build();
    schedule();
  };

  const start = async (): Promise<void> => {
    const loaded = await load(0);
    if (controller.signal.aborted || !loaded || map) return;
    map = loaded;
    build();
    // Tells the section to hide its still picture.
    zone.setAttribute('data-backdrop', '');
    schedule();
  };

  // One screen of margin: the map is fetched only when the section is about to be seen.
  const intersection = new IntersectionObserver(
    (entries) => {
      near = entries.at(-1)?.isIntersecting ?? near;
      if (near && !map) void start();
      else schedule();
    },
    { rootMargin: '100% 0px' },
  );
  intersection.observe(zone);
  window.addEventListener(
    'scroll',
    () => {
      if (near) schedule();
    },
    { passive: true, signal: controller.signal },
  );
  // The screen changed size; or content above moved the zone without any scrolling.
  const resize = new ResizeObserver((entries) => {
    if (entries.some((entry) => entry.target === canvas)) rebuild();
    else schedule();
  });
  for (const element of [canvas, zone, document.body]) resize.observe(element);
  const theme = new MutationObserver(rebuild);
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  return () => {
    controller.abort();
    intersection.disconnect();
    resize.disconnect();
    theme.disconnect();
    cancelAnimationFrame(frame);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    zone.removeAttribute('data-backdrop');
  };
}
