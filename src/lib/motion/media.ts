// Picture states on a [data-media] wrapper (styles/motion.css, docs/14-v2.2-motion-visuals.md T21.4):
// no attribute = waiting (masked), data-loaded = loaded and seen (dots grow), data-shown = no mask.
import { whenLoaderDone } from './env';

const SELECTOR = '[data-media]';
/** Share of a wrapper that must be on screen before its dots start to grow. */
const VISIBLE = 0.15;
/** Backup for a missing transitionend: grow time + longest --media-delay + margin. */
const SHOWN_AFTER_MS = 700 + 160 + 200;

const watched = new WeakSet<HTMLElement>();

function collect(root: ParentNode): HTMLElement[] {
  const found: HTMLElement[] = [];
  if (root instanceof HTMLElement && root.matches(SELECTOR)) found.push(root);
  root.querySelectorAll<HTMLElement>(SELECTOR).forEach((el) => found.push(el));
  return found;
}

/** Resolves once the media can be painted: true, or false when it failed. */
function ready(media: HTMLImageElement | HTMLVideoElement): Promise<boolean> {
  return new Promise((resolve) => {
    const ok = (): void => resolve(true);
    const failed = (): void => resolve(false);
    if (media instanceof HTMLImageElement) {
      if (media.complete) resolve(media.naturalWidth > 0);
      media.addEventListener('load', ok, { once: true });
    } else {
      if (media.hasAttribute('poster') || media.readyState >= 2) resolve(true);
      media.addEventListener('loadeddata', ok, { once: true });
      const lastSource = Array.from(media.querySelectorAll('source')).at(-1);
      lastSource?.addEventListener('error', failed, { once: true });
    }
    media.addEventListener('error', failed, { once: true });
  });
}

/** Resolves the first time enough of the element is on screen (also inside a scroller or <details>). */
function seen(element: Element): Promise<void> {
  return new Promise((resolve) => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.intersectionRatio >= VISIBLE)) return;
        observer.disconnect();
        resolve();
      },
      { threshold: VISIBLE },
    );
    observer.observe(element);
  });
}

async function watch(host: HTMLElement): Promise<void> {
  const media = host.querySelector<HTMLImageElement | HTMLVideoElement>('img, video');
  // Watched from the start: a picture scrolled past while it was still loading counts as seen.
  const visible = seen(host);
  const painted = media !== null && (await ready(media));
  if (painted) await visible;
  const shown = (): void => host.setAttribute('data-shown', '');
  host.setAttribute('data-loaded', '');
  // A failed picture is never masked: its alt text is drawn inside the <img>.
  if (!painted) {
    shown();
    return;
  }
  host.addEventListener('transitionend', (event) => {
    if (event.propertyName === '--dots') shown();
  });
  setTimeout(shown, SHOWN_AFTER_MS);
}

/** Watches each [data-media] under root (and root itself) once the intro loader is gone. */
export function scanMedia(root: ParentNode): void {
  const hosts = collect(root).filter((host) => !watched.has(host));
  hosts.forEach((host) => watched.add(host));
  void whenLoaderDone().then(() => hosts.forEach((host) => void watch(host)));
}
