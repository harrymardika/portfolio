// Lenis smooth scrolling for fine pointers when reduced motion is not requested; loaded on demand.
import type Lenis from 'lenis';

import { FINE_POINTER, prefersReducedMotion } from './env';

let instance: Lenis | null = null;

const wanted = (): boolean => window.matchMedia(FINE_POINTER).matches && !prefersReducedMotion();

/** Creates or destroys the Lenis instance so it matches the current pointer and motion preferences. */
export async function syncSmoothScroll(): Promise<void> {
  if (!wanted()) {
    instance?.destroy();
    instance = null;
    return;
  }
  if (instance) return;

  // Native scrolling stays in place when the module cannot load.
  const lenisModule = await import('lenis').catch(() => null);
  if (!lenisModule) return;
  // The preferences may have changed, or another call may have created an instance, while loading.
  if (!wanted() || instance) return;

  instance = new lenisModule.default({
    autoRaf: true,
    anchors: true,
    allowNestedScroll: true,
    stopInertiaOnNavigate: true,
    prevent: (node) => node.matches('dialog, [popover], [role="dialog"]'),
  });
}
