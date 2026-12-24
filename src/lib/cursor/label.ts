/**
 * Cursor label: shows the text of the hovered [data-cursor] element next to the pointer. Only for a fine
 * pointer without reduced motion (env.ts); touch input is ignored.
 */
import { FINE_POINTER, REDUCED_MOTION } from '@/lib/motion/env';

import { lerp, OFFSET_Y } from './follow';

const TRIGGER = '[data-cursor]';

export function initCursorLabel(label: HTMLElement): void {
  const target = { x: 0, y: 0 };
  const position = { x: 0, y: 0 };
  let hovered: Element | null = null;
  let frame = 0;

  const enabled = (): boolean =>
    window.matchMedia(FINE_POINTER).matches && !window.matchMedia(REDUCED_MOTION).matches;

  const render = (): void => {
    if (hovered?.isConnected === false) return hide();
    position.x = lerp(position.x, target.x);
    position.y = lerp(position.y, target.y);
    label.style.transform = `translate3d(${position.x}px, ${position.y}px, 0)`;
    frame = requestAnimationFrame(render);
  };

  function hide(): void {
    hovered = null;
    label.hidden = true;
    if (frame !== 0) cancelAnimationFrame(frame);
    frame = 0;
  }

  const show = (element: Element): void => {
    hovered = element;
    label.textContent = element.getAttribute('data-cursor');
    if (label.hidden) {
      // First appearance: jump straight to the pointer instead of flying in from the corner.
      position.x = target.x;
      position.y = target.y;
      label.hidden = false;
    }
    if (frame === 0) frame = requestAnimationFrame(render);
  };

  document.addEventListener('pointerover', (event) => {
    if (event.pointerType === 'touch') return;
    if (!enabled()) return hide();
    const trigger = event.target instanceof Element ? event.target.closest(TRIGGER) : null;
    if (!trigger || trigger === hovered) return;
    // pointerover fires before pointermove, so the last known position may be stale.
    target.x = event.clientX;
    target.y = event.clientY - OFFSET_Y;
    show(trigger);
  });

  document.addEventListener('pointerout', (event) => {
    if (event.pointerType === 'touch' || !hovered) return;
    const next = event.relatedTarget instanceof Element ? event.relatedTarget.closest(TRIGGER) : null;
    if (next !== hovered) hide();
  });

  document.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch') return;
    target.x = event.clientX;
    target.y = event.clientY - OFFSET_Y;
  });

  document.documentElement.addEventListener('pointerleave', hide);
  window.addEventListener('blur', hide);
}
