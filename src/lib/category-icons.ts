/**
 * The 8×8 pixel icons for content categories (docs/14-v2.2-motion-visuals.md, T21.0c). Same format as LOGO_GRID:
 * eight rows of eight characters, "1" is a filled square. Names come from category-icon-names.ts.
 *
 * This module must not be imported from any client <script>: it is not part of the JS budget (K8).
 * Render it with the PixelIcon component, which is server-rendered markup only.
 */
import type { CategoryIcon } from '@/lib/category-icon-names';

export const CATEGORY_ICONS: Record<CategoryIcon, readonly string[]> = {
  // A case with a handle on top and a seam across the middle.
  briefcase: ['00111100', '01000010', '11111111', '11111111', '11100111', '11100111', '11111111', '11111111'],
  // Two heads over two bodies, separated by a gap.
  people: ['01100110', '01100110', '00000000', '01100110', '11100111', '11100111', '11100111', '00000000'],
  // A mortarboard: a flat diamond board above a skull cap.
  cap: ['00000000', '00111100', '11111111', '00111100', '00011000', '00000110', '00000110', '00000000'],
  // A solid sheet with a folded top-right corner and gaps for text lines.
  paper: ['01111100', '01111110', '01000010', '01111110', '01000010', '01111110', '01000010', '01111110'],
  // An open book: two pages with curved tops and a spine gap between them.
  book: ['00000000', '11100111', '11100111', '11100111', '11100111', '11100111', '11111111', '00000000'],
  // A cup with handle loops on both sides, a stem, and a base.
  trophy: ['11111111', '10111101', '10111101', '01111110', '00111100', '00011000', '00111100', '01111110'],
  // A hollow medal ring with two ribbon tails below.
  badge: ['00111100', '01111110', '11100111', '11100111', '11100111', '01111110', '01100110', '01100110'],
  // A square chip with pins on the top, bottom and sides.
  chip: ['00100100', '00100100', '01111110', '11000011', '11000011', '01111110', '00100100', '00100100'],
  // A flag on a pole, with a base line.
  flag: ['01111110', '01111110', '01111110', '01111110', '01000000', '01000000', '01000000', '11111111'],
};
