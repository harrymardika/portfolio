import { describe, expect, it } from 'bun:test';

import { groupIntoLines, splitWords } from '@/lib/motion/lines';

describe('splitWords', () => {
  it('returns each word with its offsets and whether whitespace precedes it', () => {
    expect(splitWords('one  two')).toEqual([
      { text: 'one', start: 0, end: 3, spaceBefore: false },
      { text: 'two', start: 5, end: 8, spaceBefore: true },
    ]);
  });

  it('returns nothing for whitespace only', () => {
    expect(splitWords(' \n ')).toEqual([]);
  });
});

describe('groupIntoLines', () => {
  it('starts a new line when a word sits below the current line by more than the tolerance', () => {
    const tops = [0, 2, 40, 41, 80].map((top) => ({ top }));
    expect(groupIntoLines(tops, 10).map((line) => line.length)).toEqual([2, 2, 1]);
  });

  it('does not drift: the tolerance counts from the first word of a line', () => {
    const tops = [0, 8, 16].map((top) => ({ top }));
    expect(groupIntoLines(tops, 10).map((line) => line.length)).toEqual([2, 1]);
  });

  it('returns no lines for no words', () => {
    expect(groupIntoLines([], 10)).toEqual([]);
  });
});
