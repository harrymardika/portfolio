/** Names of the pixel icons for content categories; the grids are in category-icons.ts. */
export const CATEGORY_ICON_NAMES = [
  'briefcase',
  'people',
  'cap',
  'paper',
  'book',
  'trophy',
  'badge',
  'chip',
  'flag',
] as const;
export type CategoryIcon = (typeof CATEGORY_ICON_NAMES)[number];
