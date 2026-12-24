/**
 * `data-reveal="lines"` and `data-reveal="fade"`: show content when 15 % of it (or of the screen) is
 * in view. Lines are split only for the duration of the animation and the original nodes are put back
 * afterwards, so markup, ids, and listeners stay intact and later resizes rewrap normally. While split,
 * screen readers and the keyboard use the original (visually hidden); the copy is aria-hidden and inert.
 */
import { prefersReducedMotion, READY_CLASS } from './env';
import { buildLines } from './split';

const SELECTOR = '[data-reveal="lines"], [data-reveal="fade"]';
const VISIBLE = 0.15;
const LINE_MS = 900;
const LINE_DELAY_MS = 80;
const EXPO_OUT = 'cubic-bezier(0.19, 1, 0.22, 1)';

const seen = new WeakSet<Element>();
const pending = new Set<HTMLElement>();
const running = new Map<HTMLElement, () => void>();
let observer: IntersectionObserver | undefined;

const canAnimate = (): boolean =>
  document.documentElement.classList.contains(READY_CLASS) && !prefersReducedMotion();

function show(element: HTMLElement): void {
  pending.delete(element);
  observer?.unobserve(element);
  element.setAttribute('data-revealed', '');
}

function animateLines(element: HTMLElement): void {
  const lines = element.contains(document.activeElement) ? null : buildLines(element);
  if (!lines || !('animate' in element)) {
    element.setAttribute('data-reveal-fallback', '');
    return;
  }
  const original = document.createElement('span');
  original.setAttribute('data-reveal-original', '');
  original.append(...element.childNodes);
  const visual = document.createElement('span');
  visual.setAttribute('data-reveal-visual', '');
  visual.setAttribute('aria-hidden', 'true');
  visual.inert = true;
  visual.append(...lines);
  element.append(original, visual);

  const animations = lines.map((line, index) =>
    line.animate(
      [
        { transform: 'translateY(100%)', clipPath: 'inset(-10% -10% 120% -10%)' },
        { transform: 'translateY(0)', clipPath: 'inset(-10% -10% -10% -10%)' },
      ],
      { duration: LINE_MS, delay: index * LINE_DELAY_MS, easing: EXPO_OUT, fill: 'both' },
    ),
  );
  const finish = (): void => {
    if (!running.delete(element)) return;
    for (const animation of animations) animation.cancel();
    // Another script may have replaced the content meanwhile; then there is nothing to restore.
    if (original.parentNode !== element) return;
    const focused = document.activeElement;
    const hadFocus = focused instanceof HTMLElement && original.contains(focused);
    element.replaceChildren(...original.childNodes);
    if (hadFocus) focused.focus({ preventScroll: true });
  };
  running.set(element, finish);
  void Promise.all(animations.map((animation) => animation.finished)).then(finish, () => undefined);
}

function reveal(element: HTMLElement): void {
  try {
    if (element.dataset['reveal'] === 'lines' && canAnimate()) animateLines(element);
  } finally {
    // A failed split must never leave the text hidden.
    show(element);
  }
}

function onIntersect(entries: IntersectionObserverEntry[]): void {
  for (const entry of entries) {
    const element = entry.target as HTMLElement;
    const screen = entry.rootBounds?.height ?? window.innerHeight;
    const enough = entry.intersectionRatio >= VISIBLE || entry.intersectionRect.height >= screen * VISIBLE;
    if (entry.isIntersecting && enough && pending.has(element)) reveal(element);
  }
}

/** Register the reveal elements under `root`; safe to call again after content was added. */
export function scanReveal(root: ParentNode, ready: Promise<unknown>): void {
  for (const element of root.querySelectorAll<HTMLElement>(SELECTOR)) {
    if (seen.has(element)) continue;
    seen.add(element);
    if (!canAnimate()) {
      show(element);
      continue;
    }
    pending.add(element);
    // Keyboard users never wait for an animation.
    element.addEventListener('focusin', () => {
      show(element);
      running.get(element)?.();
    });
    observer ??= new IntersectionObserver(onIntersect, { threshold: [0, 0.05, 0.1, VISIBLE] });
    // Lines are measured with the real fonts.
    void ready.then(() => {
      if (pending.has(element)) observer?.observe(element);
    });
  }
}

/** Put every split element back as it was (resize, print). Pending elements stay pending. */
export function finishLines(): void {
  for (const finish of [...running.values()]) finish();
}

/** Show everything now, without motion. */
export function finishReveals(): void {
  finishLines();
  for (const element of [...pending]) show(element);
}
