import { describe, expect, it } from 'bun:test';

import { CANVAS, MARGIN } from '@/lib/visuals/canvas';
import { type Box, layoutDiagram, NODE } from '@/lib/visuals/layout';
import type { DiagramSpec } from '@/lib/visuals/schema';

const REPO = 'https://github.com/harrymardika/demo';
const EPSILON = 1e-6;

const cell = (id: string, col: number, row: number) => ({ id, label: id, col, row });

/** The item at `index`; the test fails with a clear message if there is none. */
function at<T>(items: T[], index: number): T {
  const item = items[index];
  if (item === undefined) throw new Error(`No item at ${index}`);
  return item;
}

function boxOf(boxes: Map<string, Box>, id: string): Box {
  const box = boxes.get(id);
  if (box === undefined) throw new Error(`No box ${id}`);
  return box;
}

const diagram = (nodes: DiagramSpec['nodes'], edges: DiagramSpec['edges']): DiagramSpec => ({
  label: 'Pipeline',
  nodes,
  edges,
  source: REPO,
});

/** Seven nodes on a three-column grid, with the bottom-right two cells empty. */
const sevenNodes = diagram(
  [
    cell('n0', 0, 0),
    cell('n1', 1, 0),
    cell('n2', 2, 0),
    cell('n3', 2, 1),
    cell('n4', 1, 1),
    cell('n5', 0, 1),
    cell('n6', 0, 2),
  ],
  [
    { from: 'n0', to: 'n1' },
    { from: 'n1', to: 'n2' },
    { from: 'n2', to: 'n3' },
    { from: 'n3', to: 'n4' },
    { from: 'n4', to: 'n5' },
    { from: 'n5', to: 'n6' },
    { from: 'n1', to: 'n4' },
    { from: 'n0', to: 'n4' },
  ],
);

const oneRow = diagram([cell('a', 0, 0), cell('b', 2, 0)], [{ from: 'a', to: 'b' }]);

const twoRows = diagram(
  [cell('a', 0, 0), cell('b', 1, 0), cell('c', 2, 1)],
  [
    { from: 'a', to: 'b' },
    { from: 'b', to: 'c' },
  ],
);

const cases: [string, DiagramSpec][] = [
  ['one row', oneRow],
  ['two rows', twoRows],
  ['three rows (seven nodes)', sevenNodes],
];

const inside = (box: Box): string[] => {
  const problems: string[] = [];
  if (box.x < MARGIN) problems.push(`${box.id} starts left of the margin (x=${box.x})`);
  if (box.y < MARGIN) problems.push(`${box.id} starts above the margin (y=${box.y})`);
  if (box.x + NODE.width > CANVAS.width - MARGIN) problems.push(`${box.id} ends right of the margin`);
  if (box.y + NODE.height > CANVAS.height - MARGIN)
    problems.push(`${box.id} ends below the margin (bottom=${box.y + NODE.height})`);
  return problems;
};

const overlaps = (a: Box, b: Box): boolean =>
  a.x < b.x + NODE.width - EPSILON &&
  b.x < a.x + NODE.width - EPSILON &&
  a.y < b.y + NODE.height - EPSILON &&
  b.y < a.y + NODE.height - EPSILON;

/** True when the point lies on one of the four sides of the box. */
const onBorder = ([x, y]: [number, number], box: Box): boolean => {
  const withinX = x >= box.x - EPSILON && x <= box.x + NODE.width + EPSILON;
  const withinY = y >= box.y - EPSILON && y <= box.y + NODE.height + EPSILON;
  const onSide =
    Math.abs(x - box.x) < EPSILON ||
    Math.abs(x - (box.x + NODE.width)) < EPSILON ||
    Math.abs(y - box.y) < EPSILON ||
    Math.abs(y - (box.y + NODE.height)) < EPSILON;
  return withinX && withinY && onSide;
};

describe('layoutDiagram', () => {
  for (const [name, spec] of cases) {
    it(`keeps every box inside the canvas margin (${name})`, () => {
      const { boxes } = layoutDiagram(spec);
      expect(boxes.flatMap(inside)).toEqual([]);
    });
  }

  it('keeps the drawing below the label area', () => {
    const { boxes } = layoutDiagram(sevenNodes);
    // The label takes the top 200 px of the canvas (layout.ts, TOP).
    expect(boxes.filter((box) => box.y < 200).map((box) => box.id)).toEqual([]);
  });

  it('never overlaps two boxes (seven nodes on three columns)', () => {
    const { boxes } = layoutDiagram(sevenNodes);
    const pairs = boxes.flatMap((a, index) =>
      boxes
        .slice(index + 1)
        .filter((b) => overlaps(a, b))
        .map((b) => `${a.id}/${b.id}`),
    );
    expect(pairs).toEqual([]);
  });

  it('gives one box per node, at the node id', () => {
    const { boxes } = layoutDiagram(sevenNodes);
    expect(boxes.map((box) => box.id).sort()).toEqual(sevenNodes.nodes.map((node) => node.id).sort());
  });

  it('draws every arrow with horizontal and vertical segments only', () => {
    const { arrows } = layoutDiagram(sevenNodes);
    const slanted = arrows.flatMap((arrow) =>
      arrow.points.slice(1).flatMap((point, index) => {
        const [px, py] = at(arrow.points, index);
        const [x, y] = point;
        return Math.abs(x - px) > EPSILON && Math.abs(y - py) > EPSILON ? [`${arrow.from}->${arrow.to}`] : [];
      }),
    );
    expect(slanted).toEqual([]);
  });

  it('starts each arrow on the border of its source box and ends it on the border of its target', () => {
    const { boxes, arrows } = layoutDiagram(sevenNodes);
    const byId = new Map(boxes.map((box): [string, Box] => [box.id, box]));
    const off = arrows.flatMap((arrow) => {
      const first = at(arrow.points, 0);
      const last = at(arrow.points, arrow.points.length - 1);
      const problems: string[] = [];
      if (!onBorder(first, boxOf(byId, arrow.from))) problems.push(`${arrow.from} start`);
      if (!onBorder(last, boxOf(byId, arrow.to))) problems.push(`${arrow.to} end`);
      return problems;
    });
    expect(off).toEqual([]);
  });

  it('returns one arrow per edge, with the same endpoints', () => {
    const { arrows } = layoutDiagram(sevenNodes);
    expect(arrows.map((arrow) => `${arrow.from}->${arrow.to}`)).toEqual(
      sevenNodes.edges.map((edge) => `${edge.from}->${edge.to}`),
    );
  });

  it('draws a same-row arrow as a straight horizontal line', () => {
    const { arrows } = layoutDiagram(oneRow);
    const arrow = at(arrows, 0);
    expect(arrow.points).toHaveLength(2);
    const [[x1, y1], [x2, y2]] = [at(arrow.points, 0), at(arrow.points, 1)];
    expect(y1).toBe(y2);
    expect(x2).toBeGreaterThan(x1);
  });

  it('is deterministic: the same input gives the same output', () => {
    expect(layoutDiagram(sevenNodes)).toEqual(layoutDiagram(sevenNodes));
  });
});
