import { describe, expect, it } from 'bun:test';

import { visualsSchema } from '@/lib/visuals/schema';

const SOURCE = 'content/projects/demo.md#approach';
const REPO = 'https://github.com/harrymardika/demo';

const node = (id: string, col: number, row: number, label = id) => ({ id, label, col, row });

/** A valid object: a text cover, a two-node diagram and a two-item list result. */
const minimal = () => ({
  cover: { motif: 'text', label: 'Demo', source: SOURCE },
  diagram: {
    label: 'Pipeline',
    nodes: [node('input', 0, 0), node('model', 1, 0)],
    edges: [{ from: 'input', to: 'model' }],
    source: SOURCE,
  },
  result: {
    type: 'list',
    label: 'Output',
    items: [
      { label: 'Predictions', source: SOURCE },
      { label: 'Report', source: REPO },
    ],
  },
});

const withCover = (cover: unknown) => ({ ...minimal(), cover });
const withDiagram = (diagram: unknown) => ({ ...minimal(), diagram });
const withResult = (result: unknown) => ({ ...minimal(), result });
const withNodes = (nodes: unknown[], edges: unknown[] = [{ from: 'input', to: 'model' }]) =>
  withDiagram({ ...minimal().diagram, nodes, edges });

const bars = (items: unknown[], max = 100) => ({ type: 'bars', label: 'Result', max, items });

/** The messages of every issue, as `path: message`, so a failing case says why it failed. */
function issues(value: unknown): string[] {
  const result = visualsSchema.safeParse(value);
  return result.success
    ? []
    : result.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`);
}

/** The paths of every issue, e.g. `diagram.nodes`, so a test can check which field failed. */
const paths = (value: unknown): string[] => issues(value).map((issue) => issue.slice(0, issue.indexOf(':')));

describe('visualsSchema', () => {
  it('accepts a minimal valid object', () => {
    expect(issues(minimal())).toEqual([]);
  });

  it('accepts a bars result and class-grid glyphs', () => {
    const value = {
      cover: { motif: 'class-grid', label: '20 characters', glyphs: 'abc', source: SOURCE },
      diagram: minimal().diagram,
      result: bars([{ label: 'Accuracy', value: 96, display: '96%', source: SOURCE }]),
    };
    expect(issues(value)).toEqual([]);
  });

  it('rejects unknown keys', () => {
    expect(issues({ ...minimal(), extra: true }).length).toBeGreaterThan(0);
  });

  describe('source', () => {
    it('is required on the cover', () => {
      expect(issues(withCover({ motif: 'text', label: 'Demo' })).length).toBeGreaterThan(0);
    });

    it('is required on the diagram', () => {
      const { label, nodes, edges } = minimal().diagram;
      expect(issues(withDiagram({ label, nodes, edges })).length).toBeGreaterThan(0);
    });

    it('is required on every bars item', () => {
      const value = withResult(bars([{ label: 'Accuracy', value: 96, display: '96%' }]));
      expect(issues(value).length).toBeGreaterThan(0);
    });

    it('is required on every list item', () => {
      const value = withResult({
        type: 'list',
        label: 'Output',
        items: [{ label: 'Predictions' }, { label: 'Report', source: REPO }],
      });
      expect(issues(value).length).toBeGreaterThan(0);
    });

    it('accepts a case study section and a GitHub URL', () => {
      expect(
        issues(withCover({ motif: 'text', label: 'Demo', source: 'content/projects/demo.md#summary' })),
      ).toEqual([]);
      expect(issues(withCover({ motif: 'text', label: 'Demo', source: REPO }))).toEqual([]);
    });

    it('rejects every other form of source', () => {
      const bad = [
        'content/projects/demo.md',
        'content/projects/demo.md#',
        'content/projects/demo.md#approach and more',
        'projects/demo.md#approach',
        'https://example.com/demo#approach',
        'http://github.com/harrymardika/demo',
        'https://github.com/',
      ];
      const accepted = bad.filter(
        (source) => issues(withCover({ motif: 'text', label: 'Demo', source })).length === 0,
      );
      expect(accepted).toEqual([]);
    });
  });

  describe('cover', () => {
    it('rejects an unknown motif', () => {
      expect(issues(withCover({ motif: 'radar', label: 'Demo', source: SOURCE })).length).toBeGreaterThan(0);
    });

    it('rejects glyphs on a motif other than class-grid', () => {
      expect(paths(withCover({ motif: 'text', label: 'Demo', glyphs: 'abc', source: SOURCE }))).toContain(
        'cover.glyphs',
      );
    });
  });

  describe('diagram', () => {
    it('accepts seven nodes on a three-by-three grid', () => {
      const nodes = [
        node('n0', 0, 0),
        node('n1', 1, 0),
        node('n2', 2, 0),
        node('n3', 0, 1),
        node('n4', 1, 1),
        node('n5', 2, 1),
        node('n6', 0, 2),
      ];
      const edges = [{ from: 'n0', to: 'n1' }];
      expect(issues(withNodes(nodes, edges))).toEqual([]);
    });

    it('rejects fewer than two or more than seven nodes', () => {
      expect(issues(withNodes([node('input', 0, 0)])).length).toBeGreaterThan(0);
      const eight = [];
      for (let index = 0; index < 8; index++) eight.push(node(`n${index}`, index % 3, Math.floor(index / 3)));
      expect(issues(withNodes(eight, [{ from: 'n0', to: 'n1' }])).length).toBeGreaterThan(0);
    });

    it('rejects duplicate node ids', () => {
      const value = withNodes([node('a', 0, 0), node('a', 1, 0), node('b', 2, 0)], [{ from: 'a', to: 'b' }]);
      expect(paths(value)).toContain('diagram.nodes');
    });

    it('rejects two nodes in one cell', () => {
      const value = withNodes([node('a', 0, 0), node('b', 0, 0)]);
      expect(paths(value)).toContain('diagram.nodes');
    });

    it('rejects an edge to an unknown id', () => {
      const value = withNodes([node('input', 0, 0), node('model', 1, 0)], [{ from: 'input', to: 'ghost' }]);
      expect(paths(value)).toContain('diagram.edges.0');
    });

    it('rejects an edge from a node to itself', () => {
      const value = withNodes([node('input', 0, 0), node('model', 1, 0)], [{ from: 'input', to: 'input' }]);
      expect(paths(value)).toContain('diagram.edges.0');
    });

    it('rejects no edges', () => {
      expect(issues(withNodes([node('input', 0, 0), node('model', 1, 0)], [])).length).toBeGreaterThan(0);
    });

    it('rejects a column outside 0 to 2', () => {
      expect(
        issues(withNodes([node('a', 3, 0), node('b', 0, 0)], [{ from: 'a', to: 'b' }])).length,
      ).toBeGreaterThan(0);
      expect(
        issues(withNodes([node('a', -1, 0), node('b', 0, 0)], [{ from: 'a', to: 'b' }])).length,
      ).toBeGreaterThan(0);
    });

    it('rejects a row outside 0 to 2', () => {
      expect(
        issues(withNodes([node('a', 0, 3), node('b', 0, 0)], [{ from: 'a', to: 'b' }])).length,
      ).toBeGreaterThan(0);
      expect(
        issues(withNodes([node('a', 0, -1), node('b', 0, 0)], [{ from: 'a', to: 'b' }])).length,
      ).toBeGreaterThan(0);
    });

    it('rejects a node label over 15 characters and accepts 15', () => {
      const fifteen = 'abcdefghijklmno';
      const sixteen = 'abcdefghijklmnop';
      expect(
        issues(withNodes([node('a', 0, 0, fifteen), node('b', 1, 0)], [{ from: 'a', to: 'b' }])),
      ).toEqual([]);
      expect(
        issues(withNodes([node('a', 0, 0, sixteen), node('b', 1, 0)], [{ from: 'a', to: 'b' }])).length,
      ).toBeGreaterThan(0);
    });
  });

  describe('result', () => {
    it('rejects a list with one item and accepts two', () => {
      const one = withResult({
        type: 'list',
        label: 'Output',
        items: [{ label: 'Predictions', source: SOURCE }],
      });
      expect(issues(one).length).toBeGreaterThan(0);
      expect(issues(minimal())).toEqual([]);
    });

    it('rejects a bars value above max and accepts a value equal to max', () => {
      const above = withResult(bars([{ label: 'Accuracy', value: 101, display: '101%', source: SOURCE }]));
      expect(paths(above)).toContain('result.max');
      const equal = withResult(bars([{ label: 'Accuracy', value: 100, display: '100%', source: SOURCE }]));
      expect(issues(equal)).toEqual([]);
    });

    it('rejects a bars result with no items', () => {
      expect(issues(withResult(bars([]))).length).toBeGreaterThan(0);
    });

    it('rejects a result type other than bars or list', () => {
      expect(issues(withResult({ type: 'pie', label: 'Output', items: [] })).length).toBeGreaterThan(0);
    });
  });
});
