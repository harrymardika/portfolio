/**
 * Pure image maths of scripts/generate-halftone.ts: keying, downsampling to cells, and toning. No I/O, so the same input always gives the same bytes.
 */
import type { Crop } from '../../src/lib/halftone/sources';

/** Three bytes per pixel, row by row. */
export interface RgbImage {
  readonly width: number;
  readonly height: number;
  readonly data: Uint8Array;
}

export interface Size {
  readonly width: number;
  readonly height: number;
}

export interface PhotoTone {
  readonly blackPoint: number;
  readonly whitePoint: number;
  readonly gamma: number;
  readonly sharpen: number;
  readonly clarity: number;
  readonly shadowLift: number;
  readonly keepDarkLines: number;
}

/** Values of a map: 0 and 15 steps of 17, which compresses well. */
const STEP = 17;
const channel = (image: RgbImage, pixel: number, c: number) => image.data[pixel * 3 + c] ?? 0;
const distance = (image: RgbImage, pixel: number, rgb: readonly number[]) =>
  Math.hypot(...rgb.map((value, c) => channel(image, pixel, c) - value));
const luminance = (image: RgbImage, pixel: number) =>
  (0.2126 * channel(image, pixel, 0) +
    0.7152 * channel(image, pixel, 1) +
    0.0722 * channel(image, pixel, 2)) /
  255;

/** 0 stays 0; anything above becomes a multiple of 17, never 0. */
export function quantise(value: number): number {
  return value <= 0 ? 0 : Math.max(1, Math.round(Math.min(value, 1) * 15)) * STEP;
}

function median(image: RgbImage, pixels: readonly number[]): number[] {
  return [0, 1, 2].map((c) => {
    const values = pixels.map((p) => channel(image, p, c)).sort((a, b) => a - b);
    return values[values.length >> 1] ?? 0;
  });
}

/**
 * Figure mask (1 = figure): flood fill of the corner colour from the top and side borders. The
 * bottom is not a seed, because the figure stands on it.
 */
export function keyBackground(image: RgbImage, tolerance: number, erode: number): Uint8Array {
  const { width, height } = image;
  const corners: number[] = [];
  for (let y = 0; y < Math.min(8, height); y++)
    for (let x = 0; x < Math.min(8, width); x++) corners.push(y * width + x, y * width + width - 1 - x);
  const background = median(image, corners);
  const mask = new Uint8Array(width * height).fill(1);
  const stack: number[] = [];
  const visit = (p: number) => {
    if (mask[p] !== 1 || distance(image, p, background) > tolerance) return;
    mask[p] = 0;
    stack.push(p);
  };
  for (let x = 0; x < width; x++) visit(x);
  for (let y = 0; y < height; y++) {
    visit(y * width);
    visit(y * width + width - 1);
  }
  for (let p = stack.pop(); p !== undefined; p = stack.pop()) {
    if (p >= width) visit(p - width);
    if (p + width < mask.length) visit(p + width);
    if (p % width > 0) visit(p - 1);
    if (p % width < width - 1) visit(p + 1);
  }
  for (let pass = 0; pass < erode; pass++) {
    const before = mask.slice();
    for (let p = 0; p < mask.length; p++) {
      const x = p % width;
      const edge =
        (x > 0 && before[p - 1] === 0) ||
        (x < width - 1 && before[p + 1] === 0) ||
        before[p - width] === 0 ||
        before[p + width] === 0;
      if (edge) mask[p] = 0;
    }
  }
  return mask;
}

/** Calls `visit` with the source pixels under every cell of the cropped grid. */
function eachCell(image: Size, crop: Crop, grid: Size, visit: (cell: number, pixels: number[]) => void) {
  const sx = (crop.width * image.width) / grid.width;
  const sy = (crop.height * image.height) / grid.height;
  for (let row = 0; row < grid.height; row++) {
    for (let col = 0; col < grid.width; col++) {
      const x0 = Math.floor(crop.x * image.width + col * sx);
      const y0 = Math.floor(crop.y * image.height + row * sy);
      const x1 = Math.max(x0 + 1, Math.floor(crop.x * image.width + (col + 1) * sx));
      const y1 = Math.max(y0 + 1, Math.floor(crop.y * image.height + (row + 1) * sy));
      const pixels: number[] = [];
      for (let y = y0; y < Math.min(y1, image.height); y++)
        for (let x = x0; x < Math.min(x1, image.width); x++) pixels.push(y * image.width + x);
      visit(row * grid.width + col, pixels);
    }
  }
}

interface Cells {
  readonly values: Float64Array;
  readonly inside: Uint8Array;
  readonly width: number;
}

/** Mean of the neighbours within `radius` cells that belong to the figure. */
function blurred(map: Cells, cell: number, radius: number): number {
  const { values, inside, width } = map;
  let sum = 0;
  let count = 0;
  for (let dy = -radius; dy <= radius; dy++) {
    for (let dx = -radius; dx <= radius; dx++) {
      const x = (cell % width) + dx;
      const n = cell + dy * width + dx;
      if (x < 0 || x >= width || inside[n] !== 1) continue;
      sum += values[n] ?? 0;
      count++;
    }
  }
  return count > 0 ? sum / count : (values[cell] ?? 0);
}

/** Luminance map of the figure: cells outside it are 0. Only tones change, never shapes. */
export function photoMap(
  image: RgbImage,
  mask: Uint8Array,
  crop: Crop,
  grid: Size,
  tone: PhotoTone,
): Uint8Array {
  const values = new Float64Array(grid.width * grid.height);
  const inside = new Uint8Array(values.length);
  eachCell(image, crop, grid, (cell, pixels) => {
    // Only figure pixels are averaged, so the background never bleeds into the edge.
    const figure = pixels.filter((p) => mask[p] === 1);
    if (figure.length * 2 < pixels.length || figure.length === 0) return;
    inside[cell] = 1;
    const light = figure.map((p) => luminance(image, p)).sort((a, b) => a - b);
    const mean = light.reduce((sum, value) => sum + value, 0) / light.length;
    // A flat cell is unchanged; one crossed by a thin dark line gets darker.
    const dark = light[Math.floor(light.length / 10)] ?? mean;
    values[cell] = mean + tone.keepDarkLines * (dark - mean);
  });
  const sorted = values.filter((_, i) => inside[i] === 1).sort();
  const at = (share: number) => sorted[Math.round(share * (sorted.length - 1))] ?? 0;
  const low = at(tone.blackPoint);
  const span = Math.max(at(1 - tone.whitePoint) - low, 1 / 255);
  const map = new Uint8Array(values.length);
  const cells: Cells = { values, inside, width: grid.width };
  // The wide radius follows the grid, so every output size gets the same look.
  const wide = Math.max(2, Math.round(grid.height / 32));
  values.forEach((value, cell) => {
    if (inside[cell] !== 1) return;
    const sharp =
      value +
      tone.sharpen * (value - blurred(cells, cell, 1)) +
      tone.clarity * (value - blurred(cells, cell, wide));
    const linear = Math.min(Math.max((sharp - low) / span, 0), 1);
    // Lifts hair and suit, so they keep a silhouette on the dark page.
    const stretched = linear + tone.shadowLift * (1 - linear) ** 3;
    // The smallest step, not 0: black inside the figure is still the figure.
    map[cell] = Math.max(STEP, quantise(stretched ** tone.gamma));
  });
  return map;
}

/** Contrast from the picture's own background colour: content gives dots, the background 0. */
export function inkMap(
  image: RgbImage,
  crop: Crop,
  grid: Size,
  settings: { readonly threshold: number; readonly gamma: number; readonly clearAbove?: number },
): Uint8Array {
  const { width, height } = image;
  const border: number[] = [];
  for (let x = 0; x < width; x++) border.push(x, (height - 1) * width + x);
  for (let y = 0; y < height; y++) border.push(y * width, y * width + width - 1);
  const background = median(image, border);
  const contrast = new Float64Array(width * height);
  let strongest = 0;
  for (let p = 0; p < contrast.length; p++) {
    contrast[p] = distance(image, p, background);
    strongest = Math.max(strongest, contrast[p] ?? 0);
  }
  const map = new Uint8Array(grid.width * grid.height);
  if (strongest === 0) return map;
  eachCell(image, crop, grid, (cell, pixels) => {
    // Thresholded per pixel, before averaging, so a faint pattern leaves no trace.
    const sum = pixels.reduce((total, p) => {
      const share = (contrast[p] ?? 0) / strongest;
      return total + (share < settings.threshold ? 0 : share);
    }, 0);
    const mean = sum / pixels.length;
    const cleared = Math.floor(cell / grid.width) < (settings.clearAbove ?? 0) * grid.height;
    map[cell] = cleared || mean < 0.04 ? 0 : quantise(mean ** settings.gamma);
  });
  return map;
}

/** Puts a map into a wider empty one, starting at column `left`. */
export function placeMap(map: Uint8Array, grid: Size, width: number, left: number): Uint8Array {
  const out = new Uint8Array(width * grid.height);
  for (let row = 0; row < grid.height; row++)
    out.set(map.subarray(row * grid.width, (row + 1) * grid.width), row * width + left);
  return out;
}
