// Sets data-loaded on [data-media] wrappers once their first img or video is ready.
const SELECTOR = '[data-media]';

const watched = new WeakSet<HTMLElement>();

function collect(root: ParentNode): HTMLElement[] {
  const found: HTMLElement[] = [];
  if (root instanceof HTMLElement && root.matches(SELECTOR)) found.push(root);
  root.querySelectorAll<HTMLElement>(SELECTOR).forEach((el) => found.push(el));
  return found;
}

function watch(host: HTMLElement): void {
  const done = (): void => host.setAttribute('data-loaded', '');
  const media = host.querySelector<HTMLImageElement | HTMLVideoElement>('img, video');

  if (!media) {
    done();
    return;
  }

  if (media instanceof HTMLImageElement) {
    if (media.complete) {
      done();
      return;
    }
    media.addEventListener('load', done, { once: true });
    media.addEventListener('error', done, { once: true });
    return;
  }

  if (media.hasAttribute('poster') || media.readyState >= 2) {
    done();
    return;
  }
  media.addEventListener('loadeddata', done, { once: true });
  media.addEventListener('error', done, { once: true });
  const lastSource = Array.from(media.querySelectorAll('source')).at(-1);
  lastSource?.addEventListener('error', done, { once: true });
}

/** Marks each [data-media] under root (and root itself) as loaded once its media is ready. */
export function scanMedia(root: ParentNode): void {
  for (const host of collect(root)) {
    if (watched.has(host)) continue;
    watched.add(host);
    watch(host);
  }
}
