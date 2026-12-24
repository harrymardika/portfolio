/** Bar length for a value on a zero-based scale, clamped to the track. */
export function barLength(value: number, max: number, track: number): number {
  if (max <= 0) return 0;
  return Math.round(Math.min(Math.max(value / max, 0), 1) * track * 100) / 100;
}
