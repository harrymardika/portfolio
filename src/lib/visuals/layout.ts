/** Where the diagram boxes and arrows go on the canvas; pure, so it is unit-tested. */
import { CANVAS, MARGIN } from './canvas';
import { DIAGRAM_COLUMNS, type DiagramSpec } from './schema';

export const NODE = { width: 392, height: 208 } as const;
/** Space between the label at the top and the drawing. */
const TOP = 200;

export interface Box {
  id: string;
  label: string;
  note?: string;
  x: number;
  y: number;
}

export interface Arrow {
  from: string;
  to: string;
  /** Orthogonal polyline from the edge of one box to the edge of the other. */
  points: [number, number][];
}

export function layoutDiagram(diagram: DiagramSpec): { boxes: Box[]; arrows: Arrow[] } {
  const rows = diagram.nodes.map((node) => node.row);
  const firstRow = Math.min(...rows);
  const rowCount = Math.max(...rows) - firstRow + 1;
  const columnGap = (CANVAS.width - 2 * MARGIN - DIAGRAM_COLUMNS * NODE.width) / (DIAGRAM_COLUMNS - 1);
  const rowGap = rowCount > 2 ? 48 : 160;
  const height = rowCount * NODE.height + (rowCount - 1) * rowGap;
  // Centered in the space under the label.
  const top = TOP + (CANVAS.height - TOP - MARGIN - height) / 2;

  const boxes: Box[] = diagram.nodes.map((node) => ({
    id: node.id,
    label: node.label,
    ...(node.note === undefined ? {} : { note: node.note }),
    x: MARGIN + node.col * (NODE.width + columnGap),
    y: top + (node.row - firstRow) * (NODE.height + rowGap),
  }));
  const byId = new Map(boxes.map((box) => [box.id, box]));

  const arrows = diagram.edges.map(({ from, to }): Arrow => {
    const a = byId.get(from);
    const b = byId.get(to);
    // The schema already rejects this; the check is for the type.
    if (!a || !b) throw new Error(`Diagram edge ${from} → ${to} names an unknown node`);
    const centre = (box: Box): [number, number] => [box.x + NODE.width / 2, box.y + NODE.height / 2];
    const [ax, ay] = centre(a);
    const [bx, by] = centre(b);
    const right = Math.sign(bx - ax);
    const down = Math.sign(by - ay);
    if (down === 0) {
      return {
        from,
        to,
        points: [
          [ax + (right * NODE.width) / 2, ay],
          [bx - (right * NODE.width) / 2, by],
        ],
      };
    }
    if (right === 0) {
      return {
        from,
        to,
        points: [
          [ax, ay + (down * NODE.height) / 2],
          [bx, by - (down * NODE.height) / 2],
        ],
      };
    }
    // Different column and row: leave sideways, turn halfway between the columns, then enter sideways.
    const start = ax + (right * NODE.width) / 2;
    const end = bx - (right * NODE.width) / 2;
    const middle = end - (right * columnGap) / 2;
    return {
      from,
      to,
      points: [
        [start, ay],
        [middle, ay],
        [middle, by],
        [end, by],
      ],
    };
  });

  return { boxes, arrows };
}
