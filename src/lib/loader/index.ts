/**
 * The intro loader (docs/13-v2-fidelity.md §3, T19.3). The pre-paint script in BaseLayout.astro decides
 * whether a page shows it; this module draws it. Without JavaScript there is nothing.
 *
 * Contract for other code:
 * - While `<html>` has `data-loader` the page is covered. The attribute is removed when the dissolve
 *   starts (or on skip or timeout), then `document` gets `loader:done`. To wait, use `whenLoaderDone()`
 *   from src/lib/motion/env.ts.
 * - An element with `data-loader-wait` in the HTML is one loading task, finished once it has the
 *   `data-loader-ready` attribute. The global deadline still applies.
 */
import { LOGO_GRID } from '@/lib/brand/logo';
import { LOADER_DONE_EVENT } from '@/lib/motion/env';

import { CELL_PX, LOADER_MAX_MS, LOADER_MIN_MS, LOADER_PROGRESS_END_MS } from './config';
import { type Cell, logoCells, shuffledCells } from './grid';
import { type ExitPlan, planExit, shownPercent } from './timing';

const SEED = 19;
/** Only a few pixels carry the accent colour. */
const ACCENT_CELLS = 5;
const CHECKER_ALPHA = 0.26;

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

/** Draws the grid phase (checkerboard, then the logo) and the dissolve on a canvas. */
function createPainter(canvas: HTMLCanvasElement): (elapsed: number, plan: ExitPlan) => void {
  const context = canvas.getContext('2d');
  if (!context) throw new Error('No 2D canvas');
  const styles = getComputedStyle(document.documentElement);
  const color = (name: string): string => styles.getPropertyValue(name).trim();
  const [black, light, accent] = [color('--loader'), color('--chip-fg'), color('--accent')];

  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const cols = Math.ceil(canvas.width / CELL_PX);
  const rows = Math.ceil(canvas.height / CELL_PX);
  const order = shuffledCells(cols, rows, SEED);
  const checker = order.filter((cell) => (cell.x + cell.y) % 2 === 0);
  const logo = logoCells(LOGO_GRID, cols, rows);
  const covered = new Set(logo.map((cell) => `${cell.x},${cell.y}`));
  const accents = order.filter((cell) => !covered.has(`${cell.x},${cell.y}`)).slice(0, ACCENT_CELLS);

  const fill = (cell: Cell, style: string): void => {
    context.fillStyle = style;
    context.fillRect(cell.x * CELL_PX, cell.y * CELL_PX, CELL_PX, CELL_PX);
  };
  context.fillStyle = black;
  context.fillRect(0, 0, canvas.width, canvas.height);

  let cleared = 0;
  return (elapsed, plan) => {
    if (elapsed < plan.gridMs) {
      // The checkerboard fills in over the first 60 % of the phase, then the logo appears.
      const shown = Math.ceil(checker.length * Math.min(1, elapsed / (plan.gridMs * 0.6)));
      // Dimmed cream on black: the same gray in both themes.
      for (const cell of checker.slice(0, shown)) fill(cell, black);
      context.globalAlpha = CHECKER_ALPHA;
      for (const cell of checker.slice(0, shown)) fill(cell, light);
      context.globalAlpha = 1;
      if (elapsed >= plan.gridMs * 0.6) {
        for (const cell of logo) fill(cell, cell.filled ? light : black);
        for (const cell of accents) fill(cell, accent);
      }
      return;
    }
    const target = Math.ceil(order.length * Math.min(1, (elapsed - plan.gridMs) / plan.dissolveMs));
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
    if (!planExit(performance.now())) {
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
    deadline = window.setTimeout(destroy, LOADER_MAX_MS - performance.now());

    const progress = trackTasks(observers);
    let percent = 0;
    let exit: { plan: ExitPlan; start: number; paint: ReturnType<typeof createPainter> } | undefined;
    let dissolving = false;

    const tick = (): void => {
      try {
        const now = performance.now();
        if (!exit) {
          percent = shownPercent(percent, progress.done, progress.total, now);
          label.textContent = `${percent}%`;
          if (percent === 100 && now >= Math.min(LOADER_MIN_MS, LOADER_PROGRESS_END_MS)) {
            const plan = planExit(now);
            if (!plan) {
              destroy();
              return;
            }
            const canvas = document.createElement('canvas');
            const paint = createPainter(canvas);
            overlay.replaceChildren(canvas);
            exit = { plan, start: now, paint };
          }
        } else {
          const elapsed = now - exit.start;
          if (!dissolving && elapsed >= exit.plan.gridMs) {
            dissolving = true;
            overlay.setAttribute('data-dissolving', '');
            // The page is revealed from here on; first-screen motion starts now, not after the dissolve.
            document.removeEventListener(LOADER_DONE_EVENT, destroy);
            uncover();
          }
          exit.paint(elapsed, exit.plan);
          if (elapsed >= exit.plan.gridMs + exit.plan.dissolveMs) {
            destroy();
            return;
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
