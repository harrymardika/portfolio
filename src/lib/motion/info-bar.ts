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

/** `max` is the largest scroll position, `hero` whether the page opens with a first screen that has room for
 * the bar. */
export function barShown(scrollY: number, max: number, hero: boolean): boolean {
  return max - scrollY <= BAR_REACH || (hero && scrollY <= BAR_REACH);
}

/** Live Jakarta time. Without JavaScript the clock is not shown (see the class on it). */
function startClock(footer: HTMLElement): void {
  const clock = footer.querySelector<HTMLElement>('[data-clock]');
  const output = clock?.querySelector('[data-clock-time]');
  if (!clock || !output) return;
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: clock.dataset['timezone'] ?? 'UTC',
    timeStyle: 'medium',
  });
  const tick = (): void => {
    output.textContent = formatter.format(new Date()).replace(/:/g, ' : ');
  };
  tick();
  setInterval(tick, 1000);
}

export function initInfoBar(): void {
  const footer = document.querySelector<HTMLElement>('[data-info-bar]');
  if (!footer) return;
  startClock(footer);
  const stage = document.querySelector<HTMLElement>('[data-hero]');
  const labels = footer.querySelectorAll<HTMLElement>('[data-bar-part] [data-scramble]');
  let shown = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  footer.dataset['bar'] = 'hidden';

  const update = (): void => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    // A first screen taller than the window has its text where the bar would be.
    const hero = stage !== null && stage.offsetHeight <= window.innerHeight + 1;
    // With keyboard focus in the footer the bar is there, so its links can be reached.
    const next = barShown(window.scrollY, max, hero) || footer.querySelector(':focus-visible') !== null;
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
