/** Page events the player reacts to. Returns one function that removes all of them. */

export interface Handlers {
  /** The container size, the theme, or the fonts changed. */
  layout(): void;
  /** Whether the container is on screen in a visible tab. */
  active(value: boolean): void;
  scroll: (() => void) | null;
  /** Pointer position in viewport px, or null when it left. Only for a mouse-like pointer. */
  pointer(position: { x: number; y: number } | null): void;
}

export function watch(container: HTMLElement, target: HTMLElement, handlers: Handlers): () => void {
  const controller = new AbortController();
  const { signal } = controller;
  let onScreen = false;
  const report = (): void => handlers.active(onScreen && !document.hidden);

  const intersection = new IntersectionObserver((entries) => {
    onScreen = entries.at(-1)?.isIntersecting ?? onScreen;
    report();
  });
  intersection.observe(container);
  document.addEventListener('visibilitychange', report, { signal });

  const resize = new ResizeObserver(() => handlers.layout());
  resize.observe(container);
  const theme = new MutationObserver(() => handlers.layout());
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  void document.fonts.ready.then(() => {
    if (!signal.aborted) handlers.layout();
  });

  const { scroll } = handlers;
  if (scroll) window.addEventListener('scroll', scroll, { passive: true, signal });

  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const move = (event: PointerEvent): void => {
      if (event.pointerType !== 'touch') handlers.pointer({ x: event.clientX, y: event.clientY });
    };
    target.addEventListener('pointermove', move, { passive: true, signal });
    target.addEventListener('pointerleave', () => handlers.pointer(null), { signal });
  }

  return () => {
    controller.abort();
    intersection.disconnect();
    resize.disconnect();
    theme.disconnect();
  };
}
