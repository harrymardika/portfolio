/**
 * Mounts the living halftone in the first screen (HeroStage) once the page has loaded, so the map data never
 * competes with the first paint. Reduced motion (and a failure to load) keeps the static still.
 * Announces `hero:ready` on `document` once the first picture is on screen, whichever way it is drawn,
 * and marks the section with `data-loader-ready`, which the intro loader waits for (src/lib/loader).
 */
import { createPlayer, type Player, type Rect, type Tone } from '@/lib/halftone';
import { REDUCED_MOTION, whenLoaderDone } from '@/lib/motion/env';

/**
 * The lines of the name come in one after the other as the intro loader leaves. Only on a load that
 * shows the loader, and without a hidden state in CSS: the lines are visible unless this runs.
 */
function revealName(hero: HTMLElement): void {
  if (!document.documentElement.hasAttribute('data-loader')) return;
  const lines = hero.querySelectorAll('h1 > span');
  void whenLoaderDone().then(() => {
    if (window.matchMedia(REDUCED_MOTION).matches) return;
    lines.forEach((line, i) => {
      line.animate(
        [
          { opacity: 0, transform: 'translateY(0.35em)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 700, delay: i * 120, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' },
      );
    });
  });
}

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
    // Without the pause button nothing else may keep moving (the marquee).
    document.documentElement.toggleAttribute('data-motion-paused', true);
    const images = [...hero.querySelectorAll<HTMLImageElement>('.hero-still img')];
    const visible = images.find((image) => image.getClientRects().length > 0);
    if (!visible || visible.complete) ready();
    else {
      visible.addEventListener('load', ready, { once: true });
      visible.addEventListener('error', ready, { once: true });
    }
  };

  const quiet = (): Rect[] => {
    const origin = hero.getBoundingClientRect();
    return [...hero.querySelectorAll('[data-hero-quiet], [data-hero-bar]')].flatMap((element) => {
      const box = element.getBoundingClientRect();
      // A hidden element has no box; it must not fade the corner of the picture.
      if (box.width === 0) return [];
      // The fade goes on below the hero, where the text of the next section moves up over the last dots.
      const below = element.hasAttribute('data-hero-bar') ? window.innerHeight : 0;
      return { x: box.x - origin.x, y: box.y - origin.y, width: box.width, height: box.height + below };
    });
  };

  const setLabel = (paused: boolean): void => {
    toggle.setAttribute('aria-label', toggle.dataset[paused ? 'play' : 'pause'] ?? '');
    const icon = toggle.querySelector('[data-hero-toggle-icon]');
    if (icon) icon.textContent = paused ? '▶' : 'II';
    // The marquee of the home page has no button of its own; it stops with the picture.
    document.documentElement.toggleAttribute('data-motion-paused', paused);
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
    // Shown before the player measures the page, so the dots behind the button are faded too.
    toggle.hidden = false;
    setLabel(false);
    player = createPlayer(field, {
      frames,
      quiet,
      holdUntil: whenLoaderDone(),
      stage: hero,
      onReady: () => {
        hero.dataset['heroState'] = 'canvas';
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
if (hero) {
  revealName(hero);
  mount(hero);
}
