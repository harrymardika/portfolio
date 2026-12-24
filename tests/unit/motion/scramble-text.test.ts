/** Unit tests for the pure scramble helpers: seeded random, lock progress and frame text. */
import { describe, expect, it } from 'bun:test';

import {
  DURATION_MS,
  FRAME_MS,
  SCRAMBLE_CHARS,
  createRandom,
  lockedCount,
  scrambleFrame,
} from '@/lib/motion/scramble-text';

const codePoints = (text: string): string[] => Array.from(text);

describe('scramble-text', () => {
  it('produces the same random sequence for the same seed', () => {
    const first = createRandom(1234);
    const second = createRandom(1234);
    const a = Array.from({ length: 20 }, () => first());
    const b = Array.from({ length: 20 }, () => second());
    expect(a).toEqual(b);
  });

  it('produces random values from zero up to but not including one', () => {
    const random = createRandom(7);
    for (let i = 0; i < 1000; i += 1) {
      const value = random();
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });

  it('keeps the locked prefix as the real characters', () => {
    const frame = scrambleFrame('PROJECTS', 3, createRandom(99));
    expect(frame.slice(0, 3)).toBe('PRO');
  });

  it('fills the characters after the locked prefix with scramble characters', () => {
    const frame = codePoints(scrambleFrame('PROJECTS', 2, createRandom(5)));
    for (const char of frame.slice(2)) {
      expect(SCRAMBLE_CHARS).toContain(char);
    }
  });

  it('preserves whitespace in every frame', () => {
    const text = 'two  words\tand more';
    for (let locked = 0; locked <= codePoints(text).length; locked += 1) {
      const frame = scrambleFrame(text, locked, createRandom(locked + 1));
      const spaces = (value: string): string[] => value.match(/\s/g) ?? [];
      expect(spaces(frame)).toEqual(spaces(text));
    }
  });

  it('keeps the length of the input in code points', () => {
    const text = 'ab 🙂c';
    for (let locked = 0; locked <= codePoints(text).length; locked += 1) {
      expect(codePoints(scrambleFrame(text, locked, createRandom(3)))).toHaveLength(codePoints(text).length);
    }
  });

  it('returns the input unchanged when every character is locked', () => {
    const text = 'Harry Mardika · 🙂';
    expect(scrambleFrame(text, codePoints(text).length, createRandom(11))).toBe(text);
  });

  it('locks no characters at frame zero', () => {
    expect(lockedCount(0, 12, 10)).toBe(0);
  });

  it('locks every character at the final frame', () => {
    const totalFrames = Math.round(DURATION_MS / FRAME_MS);
    expect(lockedCount(totalFrames, totalFrames, 10)).toBe(10);
  });

  it('keeps the locked count within zero and the text length', () => {
    for (let frame = -2; frame <= 15; frame += 1) {
      const locked = lockedCount(frame, 12, 10);
      expect(locked).toBeGreaterThanOrEqual(0);
      expect(locked).toBeLessThanOrEqual(10);
    }
  });

  it('locks characters monotonically as frames advance', () => {
    let previous = 0;
    for (let frame = 0; frame <= 12; frame += 1) {
      const locked = lockedCount(frame, 12, 10);
      expect(locked).toBeGreaterThanOrEqual(previous);
      previous = locked;
    }
  });

  it('uses a whole number of frames for the full duration', () => {
    expect(Number.isInteger(DURATION_MS / FRAME_MS)).toBe(true);
  });
});
