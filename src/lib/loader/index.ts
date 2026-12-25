/**
 * The intro loader (docs/15-v2.3-scroll-loader-logos.md, T22.3). The pre-paint script in BaseLayout.astro
 * decides whether a page shows it; this module plays it: a percentage counting up smoothly, a hold at
 * 100%, the logo built cell by cell, a pixel grid over it, then a dissolve. Without JavaScript there is
 * nothing.
 *
 * Contract for other code:
 * - While `<html>` has `data-loader` the page is covered. The attribute is removed when the dissolve
 *   starts (or on skip or timeout), then `document` gets `loader:done`. To wait, use `whenLoaderDone()`
 *   from src/lib/motion/env.ts.
 * - `<html data-loader-start>` is T0: `performance.now()` when the pre-paint script covered the page. The
 *   limits (LOADER_MOUNT_MS, LOADER_MAX_MS) count from it.
 * - `data-loader` is `on` until this module mounts the overlay, then `mounted`.
 * - An element with `data-loader-wait` in the HTML is one loading task, finished once it has the
 *   `data-loader-ready` attribute. The count reaches 100% even if a task hangs.
 */
import { LOGO_GRID } from '@/lib/brand/logo';
import { LOADER_DONE_EVENT } from '@/lib/motion/env';

import { CELL_PX, LOADER_MAX_MS, LOGO_BUILD_MS, LOGO_HOLD_MS } from './config';
import { type Cell, coverAt, logoOrder, shuffledCells } from './grid';
import { type Phase, nextCount, phaseAt, planLoader } from './timing';

const SEED = 19;
/** Only a few pixels carry the accent colour. */
const ACCENT_CELLS = 5;
/** Cream over black at these opacities: the same grays in both themes. */
const GRAY_ALPHA = 0.26;
const DIM_ALPHA = 0.5;
/** Share of the logo phase spent building it; it is held for the rest. */
const BUILD_SHARE = LOGO_BUILD_MS / (LOGO_BUILD_MS + LOGO_HOLD_MS);
/** Share of the grid phase spent going gray; the cells then switch to the page colour. */
const GRAY_SHARE = 0.7;

function uncover(): void {
  const root = document.documentElement;
  if (!root.hasAttribute('data-loader')) return;
  root.removeAttribute('data-loader');
  document.dispatchEvent(new Event(LOADER_DONE_EVENT));
}

function inFirstScreen(element: Element): boolean {
  const rect = element.getBoundingClientRect();
  return (
    rect.width > 0 &&
    rect.height > 0 &&
    rect.bottom > 0 &&
    rect.right > 0 &&
    rect.top < window.innerHeight &&
    rect.left < window.innerWidth
  );
}

/** Starts the real loading tasks and counts the finished ones. */
function trackTasks(observers: MutationObserver[]): { done: number; total: number } {
  const progress = { done: 0, total: 0 };
  const add = (task: Promise<unknown>): void => {
    progress.total += 1;
    const finish = (): void => void (progress.done += 1);
    void task.then(finish, finish);
  };

  add(document.fonts.ready);
  for (const image of Array.from(document.images).filter(inFirstScreen)) add(image.decode());
  for (const hold of document.querySelectorAll('[data-loader-wait]')) {
    add(
      new Promise<void>((resolve) => {
        if (hold.hasAttribute('data-loader-ready')) {
          resolve();
          return;
        }
        const observer = new MutationObserver(() => {
          if (!hold.hasAttribute('data-loader-ready')) return;
          observer.disconnect();
          resolve();
        });
        observer.observe(hold, { attributeFilter: ['data-loader-ready'] });
        observers.push(observer);
      }),
    );
  }
  return progress;
}

/** Draws the logo, the grid and the dissolve on a canvas. Catches up if frames were skipped. */
function createPainter(canvas: HTMLCanvasElement): (phase: Phase, progress: number) => void {
  const context = canvas.getContext('2d');
  if (!context) throw new Error('No 2D canvas');
  const styles = getComputedStyle(document.documentElement);
  const color = (name: string): string => styles.getPropertyValue(name).trim();
  const [black, light, accent, page] = [
    color('--loader'),
    color('--chip-fg'),
    color('--accent'),
    color('--bg'),
  ];

  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const cols = Math.ceil(canvas.width / CELL_PX);
  const rows = Math.ceil(canvas.height / CELL_PX);
  const order = shuffledCells(cols, rows, SEED);
  const logo = logoOrder(LOGO_GRID, cols, rows, SEED);
  const inLogo = new Set(logo.map((cell) => `${cell.x},${cell.y}`));
  const accents = new Set(order.filter((cell) => !inLogo.has(`${cell.x},${cell.y}`)).slice(0, ACCENT_CELLS));

  const fill = (cell: Cell, style: string, alpha = 1): void => {
    context.globalAlpha = alpha;
    context.fillStyle = style;
    context.fillRect(cell.x * CELL_PX, cell.y * CELL_PX, CELL_PX, CELL_PX);
    context.globalAlpha = 1;
  };
  /** An opaque gray: whatever was in the cell does not shine through. */
  const shade = (cell: Cell, alpha: number): void => {
    fill(cell, black);
    fill(cell, light, alpha);
  };
  context.fillStyle = black;
  context.fillRect(0, 0, canvas.width, canvas.height);

  let built = 0;
  let dimmed = false;
  let grayed = 0;
  let blanked = 0;
  let cleared = 0;
  return (phase, progress) => {
    if (phase === 'logo') {
      const target = Math.ceil(logo.length * Math.min(1, progress / BUILD_SHARE));
      for (; built < target; built += 1) fill(logo[built] as Cell, light);
      return;
    }
    if (!dimmed) {
      dimmed = true;
      for (const cell of logo) shade(cell, DIM_ALPHA);
    }
    const grid = phase === 'grid' ? progress : 1;
    const gray = coverAt(order.length, Math.min(1, grid / GRAY_SHARE));
    for (; grayed < gray; grayed += 1) {
      const cell = order[grayed] as Cell;
      if (accents.has(cell)) fill(cell, accent);
      else shade(cell, GRAY_ALPHA);
    }
    const blank = coverAt(order.length, Math.max(0, (grid - GRAY_SHARE) / (1 - GRAY_SHARE)));
    for (; blanked < blank; blanked += 1) fill(order[blanked] as Cell, page);
    if (phase !== 'dissolve') return;
    const target = Math.ceil(order.length * Math.min(1, progress));
    for (; cleared < target; cleared += 1) {
      const cell = order[cleared] as Cell;
      context.clearRect(cell.x * CELL_PX, cell.y * CELL_PX, CELL_PX, CELL_PX);
    }
  };
}

function mount(): void {
  const overlay = document.createElement('div');
  overlay.className = 'loader';
  overlay.setAttribute('aria-hidden', 'true');
  // The page behind does not scroll: not through Lenis, the wheel, or (in loader.css) touch.
  overlay.setAttribute('data-lenis-prevent', '');
  overlay.addEventListener('wheel', (event) => event.preventDefault(), { passive: false });
  const label = document.createElement('span');
  label.className = 'loader-percent font-mono text-label';
  label.textContent = '0%';
  overlay.append(label);

  const observers: MutationObserver[] = [];
  let frame = 0;
  let deadline = 0;

  const destroy = (): void => {
    cancelAnimationFrame(frame);
    clearTimeout(deadline);
    for (const observer of observers) observer.disconnect();
    window.removeEventListener('keydown', destroy, true);
    document.removeEventListener(LOADER_DONE_EVENT, destroy);
    overlay.remove();
    uncover();
  };

  try {
    const start = Number(document.documentElement.dataset['loaderStart']);
    const mounted = performance.now();
    const plan = planLoader(mounted - start);
    if (!plan) {
      destroy();
      return;
    }
    document.body.append(overlay);
    document.documentElement.dataset['loader'] = 'mounted';
    // Esc or any key: keyboard focus is never hidden under the overlay.
    window.addEventListener('keydown', destroy, true);
    overlay.addEventListener('click', destroy);
    // The pre-paint script can end the loader too (view transition, early key press).
    document.addEventListener(LOADER_DONE_EVENT, destroy);
    // Also covers background tabs, where animation frames do not run.
    deadline = window.setTimeout(destroy, start + LOADER_MAX_MS - performance.now());

    const tasks = trackTasks(observers);
    let count = 0;
    let previous = mounted;
    let paint: ReturnType<typeof createPainter> | undefined;
    let dissolving = false;

    const tick = (): void => {
      try {
        const now = performance.now();
        const dt = now - previous;
        previous = now;
        const { phase, progress } = phaseAt(now - mounted, plan);
        if (phase === 'done') {
          destroy();
          return;
        }
        if (phase === 'count' || phase === 'hold') {
          count = nextCount(count, { phase, progress, dt, ready: tasks.done >= tasks.total });
          const text = `${Math.floor(count)}%`;
          if (label.textContent !== text) label.textContent = text;
        } else {
          if (!paint) {
            const canvas = document.createElement('canvas');
            paint = createPainter(canvas);
            overlay.replaceChildren(canvas);
          }
          paint(phase, progress);
          if (phase === 'dissolve' && !dissolving) {
            dissolving = true;
            overlay.setAttribute('data-dissolving', '');
            // The page is revealed from here on; first-screen motion starts now, not after the dissolve.
            document.removeEventListener(LOADER_DONE_EVENT, destroy);
            uncover();
          }
        }
        frame = requestAnimationFrame(tick);
      } catch (error) {
        destroy();
        console.error('Loader failed:', error);
      }
    };
    frame = requestAnimationFrame(tick);
  } catch (error) {
    destroy();
    console.error('Loader failed:', error);
  }
}

export function initLoader(): void {
  if (document.documentElement.dataset['loader'] === 'on') mount();
}
