/**
 * The one entry point of the motion system (ADR 0025). Components stay plain HTML and opt in with
 * `data-reveal`, `data-scramble`, and `data-media`. After adding such elements at runtime, dispatch
 * `motion:refresh` on `document`.
 */
import { scanDraw } from './draw';
import { FINE_POINTER, READY_CLASS, REDUCED_MOTION, whenLoaderDone } from './env';
import { initInfoBar } from './info-bar';
import { scanMedia } from './media';
import { finishLines, finishReveals, scanReveal } from './reveal';
import { finishScrambles, scanScramble } from './scramble';
import { syncSmoothScroll } from './smooth-scroll';

export { scramble } from './scramble';

const FONT_WAIT_MS = 1000;

function scan(ready: Promise<unknown>): void {
  scanReveal(document, ready);
  scanDraw(document);
  scanMedia(document);
  // A first-view scramble must not play under the intro loader.
  void whenLoaderDone().then(() => scanScramble(document));
}

function finishAll(): void {
  finishReveals();
  finishScrambles();
}

export function initMotion(): void {
  const root = document.documentElement;
  initInfoBar();
  try {
    const fonts = Promise.race([
      document.fonts.ready,
      new Promise((resolve) => setTimeout(resolve, FONT_WAIT_MS)),
    ]);
    // First-screen reveals start when the intro loader starts to dissolve.
    const ready = Promise.all([fonts, whenLoaderDone()]);
    scan(ready);
    document.addEventListener('motion:refresh', () => scan(ready));

    window.matchMedia(REDUCED_MOTION).addEventListener('change', (event) => {
      if (event.matches) finishAll();
      void syncSmoothScroll();
    });
    window.matchMedia(FINE_POINTER).addEventListener('change', () => void syncSmoothScroll());
    window.addEventListener('beforeprint', finishAll);
    let width = window.innerWidth;
    window.addEventListener('resize', () => {
      if (window.innerWidth !== width) finishLines();
      width = window.innerWidth;
    });
    void syncSmoothScroll();
    // Tells the safety timer in BaseLayout that hidden content will be shown. Set once the effects are
    // wired; the loader always ends before that timer.
    void whenLoaderDone().then(() => {
      root.dataset['motion'] = 'on';
    });
  } catch (error) {
    root.classList.remove(READY_CLASS);
    console.error('Motion disabled:', error);
  }
}
