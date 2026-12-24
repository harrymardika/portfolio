/** Size of every project picture. 3:2 matches the thumbnail strips, so covers are never cropped. */
export const CANVAS = { width: 1500, height: 1000 } as const;

/** Outer margin of the label and the drawings. */
export const MARGIN = 80;

/** The files one visuals.yaml produces; the names match the `images[].kind` values (T17.1). */
export const VISUAL_KINDS = ['cover', 'diagram', 'result'] as const;
export type VisualKind = (typeof VISUAL_KINDS)[number];
