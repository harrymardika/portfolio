/** Pure helpers for the scramble text effect: seeded random, lock progress and frame text. No DOM. */

export const SCRAMBLE_CHARS = '#%&*+=?01()<>/';
export const FRAME_MS = 25;
export const DURATION_MS = 300;

/** mulberry32: a small seeded PRNG that returns values in [0, 1). */
export function createRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** How many leading characters are real at a given frame. Monotonic: 0 at frame 0, `length` at the last frame. */
export function lockedCount(frame: number, totalFrames: number, length: number): number {
  if (length <= 0) return 0;
  if (frame >= totalFrames) return length;
  if (frame <= 0) return 0;
  return Math.floor((length * frame) / totalFrames);
}

/**
 * One frame of the effect: the first `locked` code points are kept, the rest become random
 * scramble characters. Whitespace is always kept, and the result has the same code point count.
 */
export function scrambleFrame(text: string, locked: number, random: () => number): string {
  let out = '';
  let index = 0;
  for (const char of text) {
    if (index < locked || /\s/.test(char)) {
      out += char;
    } else {
      const pick = Math.min(SCRAMBLE_CHARS.length - 1, Math.floor(random() * SCRAMBLE_CHARS.length));
      out += SCRAMBLE_CHARS.charAt(pick);
    }
    index += 1;
  }
  return out;
}
