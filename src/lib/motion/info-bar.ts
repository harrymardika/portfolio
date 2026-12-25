/**
 * The info bar that stays at the foot of the screen (docs/15-v2.3-scroll-loader-logos.md, T22.1): shown on a
 * full first screen, gone while the page is read, and back at the end of the page, always in the same place.
 * `data-bar` on the footer holds its state; without this module the bar is a plain row of the footer.
 */
import { whenLoaderDone } from './env';
import { DURATION_MS } from './scramble-text';
import { scramble } from './scramble';

/** Px from either end of the page within which the bar shows. The footer keeps this much room above it. */
export const BAR_REACH = 48;

/** `max` is the largest scroll position, `hero` whether the page opens with a full first screen. */
export function barShown(scrollY: number, max: number, hero: boolean): boolean {
  return max - scrollY <= BAR_REACH || (hero && scrollY <= BAR_REACH);
}

export function initInfoBar(footer: HTMLElement): void {
  const hero = document.querySelector('[data-hero]') !== null;
  const labels = footer.querySelectorAll<HTMLElement>('[data-bar-part] [data-scramble]');
  let shown = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  footer.dataset['bar'] = 'hidden';

  const update = (): void => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    // With focus in the footer the bar is there, so its links can be reached.
    const next = barShown(window.scrollY, max, hero) || footer.contains(document.activeElement);
    if (next === shown) return;
    shown = next;
    clearTimeout(timer);
    footer.dataset['bar'] = shown ? 'shown' : 'leaving';
    for (const label of labels) scramble(label, !shown);
    // A little early: at its end the effect puts the text back.
    if (!shown) timer = setTimeout(() => (footer.dataset['bar'] = 'hidden'), DURATION_MS - 20);
  };

  void whenLoaderDone().then(() => {
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    footer.addEventListener('focusin', update);
    // The new focus is only known after this event.
    footer.addEventListener('focusout', () => setTimeout(update));
    // The page can also grow or shrink without a scroll (filters, opened rows).
    new ResizeObserver(update).observe(document.body);
  });
}
