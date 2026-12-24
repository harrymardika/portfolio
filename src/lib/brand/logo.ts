/**
 * The logo as data (docs/13-v2-fidelity.md §5.6, D56): an 8×8 grid, "1" is a filled square. Every use
 * (pill, loader, favicon, preview images) is drawn from this one grid.
 */
export const LOGO_SIZE = 8;

export const LOGO_GRID: readonly string[] = [
  '11000011',
  '11000011',
  '11111111',
  '11000011',
  '11100111',
  '11111111',
  '11011011',
  '11000011',
];

/** SVG path data for a pixel grid, one unit per square. */
export function gridPath(grid: readonly string[]): string {
  return grid
    .flatMap((row, y) => Array.from(row, (cell, x) => (cell === '1' ? `M${x} ${y}h1v1h-1z` : '')))
    .join('');
}
