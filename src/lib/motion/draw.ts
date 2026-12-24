// Scroll-linked progress for [data-reveal="draw"] elements, written to the --draw custom property.
const SELECTOR = '[data-reveal="draw"]';
/** Progress starts when the element top reaches this share of the viewport height (from the bottom). */
const START = 0.8;
/** Progress is complete when the element top reaches this share of the viewport height. */
const END = 0.4;

type Drawable = HTMLElement | SVGElement;

const tracked = new Set<Drawable>();
let listening = false;
let frame = 0;

/** Maps an element top (px) to draw progress in [0, 1]: 0 at 80% of the viewport, 1 at 40%. */
export function drawProgress(top: number, viewportHeight: number): number {
  if (viewportHeight <= 0) return 1;
  const ratio = top / viewportHeight;
  if (ratio >= START) return 0;
  if (ratio <= END) return 1;
  return (START - ratio) / (START - END);
}

function collect(root: ParentNode): Drawable[] {
  const found: Drawable[] = [];
  if ((root instanceof HTMLElement || root instanceof SVGElement) && root.matches(SELECTOR)) {
    found.push(root);
  }
  root.querySelectorAll<Drawable>(SELECTOR).forEach((el) => found.push(el));
  return found;
}

function update(): void {
  frame = 0;
  const viewport = window.innerHeight;
  const atEnd = window.scrollY + viewport >= document.documentElement.scrollHeight - 1;
  for (const el of tracked) {
    if (!el.isConnected) {
      tracked.delete(el);
      continue;
    }
    const progress = atEnd ? 1 : drawProgress(el.getBoundingClientRect().top, viewport);
    el.style.setProperty('--draw', String(progress));
  }
}

function schedule(): void {
  if (frame === 0) frame = requestAnimationFrame(update);
}

function listen(): void {
  if (listening) return;
  listening = true;
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
}

/** Registers every [data-reveal="draw"] under root (and root itself). Safe to call repeatedly. */
export function scanDraw(root: ParentNode): void {
  for (const el of collect(root)) tracked.add(el);
  if (tracked.size === 0) return;
  listen();
  if (frame !== 0) cancelAnimationFrame(frame);
  frame = 0;
  update();
}
