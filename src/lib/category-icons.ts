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
  // Two people side by side: each head is centred over its shoulders.
  people: ['01100110', '01100110', '00000000', '01100110', '11111111', '11111111', '11111111', '00000000'],
  // A mortarboard: a flat diamond board over a skull cap, with a tassel on the right.
  cap: ['00000000', '00011000', '01111110', '11111111', '00111101', '00111101', '00000001', '00000000'],
  // A solid sheet with a folded top-right corner and gaps for text lines.
  paper: ['01111100', '01111110', '01000010', '01111110', '01000010', '01111110', '01000010', '01111110'],
  // An open book in outline: two pages that meet at the spine.
  book: ['00000000', '01100110', '10011001', '10011001', '10011001', '10011001', '11111111', '00011000'],
  // A cup with handle loops on both sides, a stem, and a base.
  trophy: ['11111111', '10111101', '10111101', '01111110', '00111100', '00011000', '00111100', '01111110'],
  // A round medal with a hole and two ribbon tails.
  badge: ['00111100', '01111110', '01100110', '01100110', '01111110', '00111100', '01100110', '01000010'],
  // A square chip with pins on the top, bottom and sides.
  chip: ['00100100', '00100100', '01111110', '11000011', '11000011', '01111110', '00100100', '00100100'],
  // A flag on a pole, with a base line.
  flag: ['01111110', '01111110', '01111110', '01111110', '01000000', '01000000', '01000000', '11111111'],
};
