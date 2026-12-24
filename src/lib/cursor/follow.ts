/** Share of the remaining distance the label covers on each animation frame. */
export const LERP = 0.2;
/** Gap in pixels between the pointer and the label, so the label sits above the cursor. */
export const OFFSET_Y = 24;

/** Moves `from` the share `ease` of the way toward `to`. Pure, so the follow motion can be tested alone. */
export function lerp(from: number, to: number, ease: number = LERP): number {
  return from + (to - from) * ease;
}
