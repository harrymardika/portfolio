/** How the pointer disturbs nearby dots. */
import { hash, smooth } from './hash';

export const CURSOR_RADIUS = 120;
const GROW = 0.45;
/** Empty background cells also get a small dot, so the disturbance shows everywhere. */
const GHOST = 0.32;
const PUSH = 10;
const SCATTER = 5;
const EASE_MS = 140;

export interface Dot {
  x: number;
  y: number;
  level: number;
}

/** Changes `dot` in place for a pointer at (px, py) with the given strength 0..1. */
export function disturb(dot: Dot, px: number, py: number, strength: number, col: number, row: number): void {
  const dx = dot.x - px;
  const dy = dot.y - py;
  const distance = Math.hypot(dx, dy);
  if (strength <= 0 || distance >= CURSOR_RADIUS) return;
  const force = smooth(1 - distance / CURSOR_RADIUS) * strength;
  const push = distance > 0 ? (PUSH * force) / distance : 0;
  dot.level = Math.min(1, dot.level + force * (dot.level > 0 ? GROW : GHOST));
  dot.x += dx * push + (hash(col, row, 11) - 0.5) * 2 * SCATTER * force;
  dot.y += dy * push + (hash(col, row, 12) - 0.5) * 2 * SCATTER * force;
}

/** Moves `value` towards `target` over `dt` ms and lands on it exactly. */
export function ease(value: number, target: number, dt: number): number {
  const next = target + (value - target) * Math.exp(-dt / EASE_MS);
  return Math.abs(next - target) < 0.02 ? target : next;
}
