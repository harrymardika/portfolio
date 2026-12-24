/** Loads map PNGs (one pixel = one value, read from the red channel) on demand. */
import type { HalftoneMap, Tone } from './level';

export interface Frame {
  readonly url: string;
  readonly tone: Tone;
}

async function load({ url, tone }: Frame): Promise<HalftoneMap> {
  const image = new Image();
  image.src = url;
  await image.decode();
  const { naturalWidth: width, naturalHeight: height } = image;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('2D canvas is not available');
  ctx.drawImage(image, 0, 0);
  const pixels = ctx.getImageData(0, 0, width, height).data;
  const data = new Uint8Array(width * height);
  for (let i = 0; i < data.length; i++) data[i] = pixels[i * 4] ?? 0;
  return { width, height, data, tone };
}

/** Returns a cached loader; a frame that cannot be loaded resolves to null and is skipped. */
export function frameLoader(frames: readonly Frame[]): (index: number) => Promise<HalftoneMap | null> {
  const cache: Promise<HalftoneMap | null>[] = [];
  return (index) => {
    const frame = frames[index];
    if (!frame) return Promise.resolve(null);
    return (cache[index] ??= load(frame).catch((error: unknown) => {
      console.warn(`halftone: skipped ${frame.url}`, error);
      return null;
    }));
  };
}
