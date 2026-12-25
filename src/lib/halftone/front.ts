/**
 * The ragged front of dots shared by the hero and the fixed backdrop (docs/14-v2.2-motion-visuals.md
 * §6): dots shrink to nothing across a soft edge whose line wanders along the columns.
 */
import { clamp01, hash, smooth } from './hash';

export interface Edge {
  /** Px over which a dot shrinks from full size to nothing. */
  readonly feather: number;
  /** How far the edge wanders to both sides, in px. */
  readonly ragged: number;
}
export const HERO_EDGE: Edge = { feather: 220, ragged: 110 };
export const BACKDROP_EDGE: Edge = { feather: 120, ragged: 60 };

/** Columns between two knots of the noise, so a full swing takes about 14 columns. */
const KNOT_COLS = 7;

/** Value noise -1..1 along the columns, period of about 14 columns. */
export function wander(col: number, seed: number): number {
  const at = col / KNOT_COLS;
  const knot = Math.floor(at);
  const a = hash(knot, 0, seed);
  const b = hash(knot + 1, 0, seed);
  return (a + (b - a) * smooth(at - knot)) * 2 - 1;
}

/**
 * Dot size 0..1. distance = px from the front line, positive on the kept side.
 * Always 0 for distance <= -edge.ragged, always 1 for distance >= edge.feather + edge.ragged.
 */
export function frontScale(col: number, row: number, distance: number, edge: Edge, seed: number): number {
  const t = clamp01((distance + edge.ragged * wander(col, seed)) / edge.feather);
  return clamp01(t * 1.6 - hash(col, row, 7) * 0.6);
}
