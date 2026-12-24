/** Pure helpers of the line splitter (docs/13-v2-fidelity.md §5.5); the DOM work is in split.ts. */

export interface Word {
  readonly text: string;
  readonly start: number;
  readonly end: number;
  /** Whitespace stands before the word in its text node. */
  readonly spaceBefore: boolean;
}

export function splitWords(text: string): Word[] {
  return Array.from(text.matchAll(/\S+/g), (match) => ({
    text: match[0],
    start: match.index,
    end: match.index + match[0].length,
    spaceBefore: /\s/.test(text.charAt(match.index - 1)),
  }));
}

/**
 * Group words, in reading order, into lines by the top of their box. A word starts a new line when it
 * sits more than `tolerance` px below the first word of the current line.
 */
export function groupIntoLines<T extends { readonly top: number }>(
  words: readonly T[],
  tolerance: number,
): T[][] {
  const lines: T[][] = [];
  let lineTop = 0;
  for (const word of words) {
    const current = lines.at(-1);
    if (current && word.top - lineTop <= tolerance) {
      current.push(word);
    } else {
      lines.push([word]);
      lineTop = word.top;
    }
  }
  return lines;
}
