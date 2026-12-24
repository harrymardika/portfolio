/**
 * Mounts the animated halftone in the home hero once the page has loaded, so the map data never
 * competes with the first paint. Reduced motion (and a failure to load) keeps the static still.
 * Announces `hero:ready` on `document` once the first picture is on screen, whichever way it is drawn,
 * and marks the section with `data-loader-ready`, which the intro loader waits for (src/lib/loader).
 */
import { createPlayer, type Player, type Rect, type Tone } from '@/lib/halftone';
import { REDUCED_MOTION } from '@/lib/motion/env';

function mount(hero: HTMLElement): void {
  const field = hero.querySelector<HTMLElement>('[data-hero-field]');
  const toggle = hero.querySelector<HTMLButtonElement>('[data-hero-toggle]');
  if (!field || !toggle) return;
  const frames = JSON.parse(hero.dataset['frames'] ?? '[]') as { url: string; tone: Tone }[];
  const reduce = window.matchMedia(REDUCED_MOTION);
  let player: Player | undefined;

  const ready = (): void => {
    if (hero.hasAttribute('data-loader-ready')) return;
    hero.setAttribute('data-loader-ready', '');
    document.dispatchEvent(new CustomEvent('hero:ready'));
  };

  const showStill = (): void => {
    player?.destroy();
    player = undefined;
    toggle.hidden = true;
    hero.dataset['heroState'] = 'static';
    const images = [...hero.querySelectorAll<HTMLImageElement>('.hero-still img')];
    const visible = images.find((image) => image.getClientRects().length > 0);
    if (!visible || visible.complete) ready();
    else {
      visible.addEventListener('load', ready, { once: true });
      visible.addEventListener('error', ready, { once: true });
    }
  };

  const quiet = (): Rect[] => {
    const origin = field.getBoundingClientRect();
    return [...hero.querySelectorAll('[data-hero-quiet]')].map((element) => {
      const box = element.getBoundingClientRect();
      return { x: box.x - origin.x, y: box.y - origin.y, width: box.width, height: box.height };
    });
  };

  const setLabel = (paused: boolean): void => {
    toggle.setAttribute('aria-label', toggle.dataset[paused ? 'play' : 'pause'] ?? '');
    const icon = toggle.querySelector('[data-hero-toggle-icon]');
    if (icon) icon.textContent = paused ? '▶' : 'II';
  };

  toggle.addEventListener('click', () => {
    if (!player) return;
    if (player.paused) player.play();
    else player.pause();
    setLabel(player.paused);
  });
  reduce.addEventListener('change', () => {
    if (reduce.matches) showStill();
  });

  if (reduce.matches) {
    showStill();
    return;
  }

  const start = (): void => {
    // The preference may have changed while waiting.
    if (reduce.matches || player) return;
    player = createPlayer(field, {
      frames,
      quiet,
      dissolve: true,
      cursorTarget: hero,
      onReady: () => {
        hero.dataset['heroState'] = 'canvas';
        toggle.hidden = frames.length < 2;
        setLabel(false);
        ready();
      },
      onError: showStill,
    });
  };
  const idle = (): void => {
    if ('requestIdleCallback' in window) window.requestIdleCallback(start, { timeout: 1000 });
    else setTimeout(start, 200);
  };
  if (document.readyState === 'complete') idle();
  else window.addEventListener('load', idle, { once: true });
}

const hero = document.querySelector<HTMLElement>('[data-hero]');
if (hero) mount(hero);
