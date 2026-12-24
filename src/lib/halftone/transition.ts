/** Scanline/glitch change between two frames of dot levels. */
import { hash } from './hash';

const STEPS = 3;
const MIN_BAND = 3;
const BAND_SPREAD = 6;
const MAX_SHIFT = 14;

/**
 * Writes the in-between frame to `out`. At progress 0 it is exactly `from`, at 1 exactly `to`.
 * Horizontal bands shift sideways, levels are quantised in the middle, and every band flips to the new
 * frame at its own threshold. The same `seed` gives the same bands.
 */
export function transition(
  from: Float32Array,
  to: Float32Array,
  out: Float32Array,
  cols: number,
  progress: number,
  seed: number,
): void {
  if (progress <= 0) return out.set(from);
  if (progress >= 1) return out.set(to);
  const rows = cols > 0 ? out.length / cols : 0;
  const envelope = Math.sin(Math.PI * progress);
  for (let row = 0, band = 0; row < rows; band++) {
    const end = Math.min(rows, row + MIN_BAND + Math.floor(hash(band, 0, seed) * BAND_SPREAD));
    const source = progress >= 0.2 + 0.6 * hash(band, 1, seed) ? to : from;
    const shift = Math.round((hash(band, 2, seed) * 2 - 1) * MAX_SHIFT * envelope);
    for (; row < end; row++) {
      for (let col = 0; col < cols; col++) {
        const c = col - shift;
        const level = c >= 0 && c < cols ? (source[row * cols + c] ?? 0) : 0;
        const stepped = Math.round(level * STEPS) / STEPS;
        out[row * cols + col] = level + (stepped - level) * envelope;
      }
    }
  }
}
