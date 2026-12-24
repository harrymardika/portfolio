/** DOM scramble effect for mono labels: the text decodes left to right on first view, hover or focus. */
import { prefersReducedMotion } from './env';
import { DURATION_MS, FRAME_MS, createRandom, lockedCount, scrambleFrame } from './scramble-text';

const VISIBLE_RATIO = 0.15;
const TRIGGERS = 'a, button, summary';
const HIDDEN = '[aria-hidden="true"]';

interface WordSlot {
  readonly fx: HTMLElement;
  readonly text: string;
  /** Code points of the whole element that come before this word. */
  readonly offset: number;
}

interface TextGroup {
  readonly original: Text;
  readonly nodes: readonly ChildNode[];
}

/** Cancel functions of the effects that are running, keyed by element. */
const running = new Map<HTMLElement, () => void>();
const wired = new WeakSet<HTMLElement>();
let observer: IntersectionObserver | undefined;

function collectTextNodes(element: Element): Text[] {
  const found: Text[] = [];
  for (const child of Array.from(element.childNodes)) {
    if (child instanceof Text) {
      if (/\S/.test(child.data)) found.push(child);
    } else if (child instanceof Element && !child.matches(HIDDEN)) {
      found.push(...collectTextNodes(child));
    }
  }
  return found;
}

/** Runs the effect once on the element. No-op under reduced motion or while it is already running. */
export function scramble(element: HTMLElement): void {
  if (prefersReducedMotion() || running.has(element)) return;

  const doc = element.ownerDocument;
  const groups: TextGroup[] = [];
  const slots: WordSlot[] = [];
  let total = 0;

  for (const node of collectTextNodes(element)) {
    const nodes: ChildNode[] = [];
    for (const part of node.data.split(/(\s+)/)) {
      if (part === '') continue;
      if (/^\s+$/.test(part)) {
        nodes.push(doc.createTextNode(part));
        continue;
      }
      const real = doc.createElement('span');
      real.setAttribute('data-scramble-real', '');
      real.textContent = part;

      const fx = doc.createElement('span');
      fx.setAttribute('aria-hidden', 'true');
      fx.setAttribute('data-scramble-fx', '');

      const word = doc.createElement('span');
      word.setAttribute('data-scramble-word', '');
      word.append(real, fx);

      nodes.push(word);
      slots.push({ fx, text: part, offset: total });
      total += Array.from(part).length;
    }
    groups.push({ original: node, nodes });
  }

  if (groups.length === 0) return;

  for (const group of groups) {
    const fragment = doc.createDocumentFragment();
    fragment.append(...group.nodes);
    group.original.replaceWith(fragment);
  }

  const random = createRandom(Math.floor(Math.random() * 0x100000000));
  const frames = Math.max(1, Math.round(DURATION_MS / FRAME_MS));

  const render = (frame: number): void => {
    const locked = lockedCount(frame, frames, total);
    for (const slot of slots) {
      const own = Math.min(Array.from(slot.text).length, Math.max(0, locked - slot.offset));
      slot.fx.textContent = scrambleFrame(slot.text, own, random);
    }
  };

  const restore = (): void => {
    for (const group of groups) {
      const first = group.nodes[0];
      // Content was replaced by other code meanwhile: leave that node alone.
      if (!first?.isConnected) continue;
      first.before(group.original);
      for (const node of group.nodes) {
        if (node.isConnected) node.remove();
      }
    }
  };

  const cancel = (): void => {
    clearInterval(timer);
    restore();
    running.delete(element);
  };

  let frame = 0;
  render(frame);
  const timer = setInterval(() => {
    frame += 1;
    if (frame >= frames) {
      cancel();
      return;
    }
    render(frame);
  }, FRAME_MS);

  running.set(element, cancel);
}

function getObserver(): IntersectionObserver | undefined {
  if (observer === undefined && typeof IntersectionObserver !== 'undefined') {
    observer = new IntersectionObserver(
      (entries, self) => {
        for (const entry of entries) {
          if (!entry.isIntersecting || entry.intersectionRatio < VISIBLE_RATIO) continue;
          self.unobserve(entry.target);
          if (entry.target instanceof HTMLElement) scramble(entry.target);
        }
      },
      { threshold: VISIBLE_RATIO },
    );
  }
  return observer;
}

function wire(element: HTMLElement): void {
  if (wired.has(element)) return;
  wired.add(element);

  getObserver()?.observe(element);

  const trigger = element.closest<HTMLElement>(TRIGGERS) ?? element;
  trigger.addEventListener('pointerenter', (event: PointerEvent) => {
    if (event.pointerType !== 'touch') scramble(element);
  });
  trigger.addEventListener('focusin', () => scramble(element));
}

/** Wires every `[data-scramble]` element under root (and root itself). Safe to call repeatedly. */
export function scanScramble(root: ParentNode): void {
  if (root instanceof HTMLElement && root.matches('[data-scramble]')) wire(root);
  for (const element of root.querySelectorAll<HTMLElement>('[data-scramble]')) wire(element);
}

/** Restores every running effect at once, for example before the page is torn down. */
export function finishScrambles(): void {
  for (const cancel of [...running.values()]) cancel();
}
