/**
 * Build the visual copy of an element, one block per rendered line, keeping inline markup (links,
 * strong). The original nodes are only read here, never changed.
 */
import { groupIntoLines, splitWords } from './lines';

const INLINE_TAGS = 'a,abbr,b,br,cite,code,em,i,mark,small,span,strong,sub,sup,time,u,wbr';

interface PlacedWord {
  readonly text: string;
  readonly top: number;
  readonly spaceBefore: boolean;
  /** Inline ancestors below the split element, outermost first. */
  readonly chain: readonly Element[];
}

function ancestorsBelow(node: Node, root: Element): Element[] {
  const chain: Element[] = [];
  for (let parent = node.parentElement; parent && parent !== root; parent = parent.parentElement) {
    chain.unshift(parent);
  }
  return chain;
}

function measureWords(element: HTMLElement): PlacedWord[] {
  const words: PlacedWord[] = [];
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  let spacePending = false;
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node.textContent ?? '';
    const chain = ancestorsBelow(node, element);
    for (const word of splitWords(text)) {
      range.setStart(node, word.start);
      range.setEnd(node, word.end);
      const box = range.getClientRects()[0];
      if (!box) continue;
      words.push({ text: word.text, top: box.top, spaceBefore: word.spaceBefore || spacePending, chain });
      spacePending = false;
    }
    spacePending ||= /\s$/.test(text);
  }
  return words;
}

function buildLine(words: readonly PlacedWord[]): HTMLSpanElement {
  const line = document.createElement('span');
  line.setAttribute('data-reveal-line', '');
  let open: { source: Element; copy: Element }[] = [];
  for (const [index, word] of words.entries()) {
    let shared = 0;
    while (shared < word.chain.length && open[shared]?.source === word.chain[shared]) shared += 1;
    open = open.slice(0, shared);
    if (word.spaceBefore && index > 0) (open.at(-1)?.copy ?? line).append(' ');
    for (const source of word.chain.slice(shared)) {
      const copy = source.cloneNode(false) as Element;
      copy.removeAttribute('id');
      (open.at(-1)?.copy ?? line).append(copy);
      open.push({ source, copy });
    }
    (open.at(-1)?.copy ?? line).append(word.text);
  }
  return line;
}

/** The lines of `element` as new nodes, or null when its content cannot be split safely. */
export function buildLines(element: HTMLElement): HTMLSpanElement[] | null {
  const style = getComputedStyle(element);
  if (/flex|grid|table/.test(style.display) || element.querySelector(`:not(${INLINE_TAGS})`)) return null;
  const tolerance = parseFloat(style.fontSize) / 2;
  const lines = groupIntoLines(measureWords(element), tolerance);
  return lines.length > 0 ? lines.map(buildLine) : null;
}
