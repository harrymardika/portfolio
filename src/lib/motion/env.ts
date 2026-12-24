/** Media queries and shared values of the motion system (docs/13-v2-fidelity.md §5.5). */
export const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';
export const FINE_POINTER = '(hover: hover) and (pointer: fine)';
/** Set on <html> by the pre-paint script in BaseLayout.astro; only then may content start hidden. */
export const READY_CLASS = 'motion-ready';

export const prefersReducedMotion = (): boolean => window.matchMedia(REDUCED_MOTION).matches;
