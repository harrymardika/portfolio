/** Media queries and shared values of the motion system (docs/13-v2-fidelity.md §5.5). */
export const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';
export const FINE_POINTER = '(hover: hover) and (pointer: fine)';
/** Set on <html> by the pre-paint script in BaseLayout.astro; only then may content start hidden. */
export const READY_CLASS = 'motion-ready';

export const prefersReducedMotion = (): boolean => window.matchMedia(REDUCED_MOTION).matches;

/** Dispatched on `document` when the intro loader stops covering the page (src/lib/loader). */
export const LOADER_DONE_EVENT = 'loader:done';

/** Resolves once the page is not covered by the intro loader; at once when there is none. */
export const whenLoaderDone = (): Promise<void> =>
  document.documentElement.hasAttribute('data-loader')
    ? new Promise((resolve) => document.addEventListener(LOADER_DONE_EVENT, () => resolve(), { once: true }))
    : Promise.resolve();
