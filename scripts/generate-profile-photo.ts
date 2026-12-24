#!/usr/bin/env bun
/**
 * The website's profile photo (issue #43): the owner's own studio photo in the site's charcoal and
 * cream, on a cream background instead of the blue one. Only background and color change; the person
 * is not retouched. The PDFs keep the original (`photo_print` in content/profile.yaml).
 *   bun run photo                     content/media/profile.jpg → content/media/profile-web.webp
 */
import { join } from 'node:path';

import sharp from 'sharp';

const MEDIA = join(import.meta.dir, '..', 'content/media');
/** Mirror --bg, --fg, and --card (dark) in src/styles/tokens.css; an image file cannot read them. */
const CHARCOAL = [26, 28, 28] as const;
const CREAM = [249, 244, 235] as const;
const BACKDROP = [217, 212, 203] as const;
/** Color distance to the backdrop at which a pixel starts to belong, and fully belongs, to the person. */
const NEAR = 14;
const FAR = 58;

const { data, info } = await sharp(join(MEDIA, 'profile.jpg'))
  .removeAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });
const { width, height } = info;
const at = (index: number, channel: number): number => data[index * 3 + channel] ?? 0;

/** The backdrop is lit unevenly: estimate it per pixel from the clean strips at both sides of its row. */
const STRIP = 24;
function rowBackdrop(y: number, fromX: number): number[] {
  return [0, 1, 2].map((channel) => {
    let sum = 0;
    let count = 0;
    for (let row = Math.max(0, y - 4); row <= Math.min(height - 1, y + 4); row += 1) {
      for (let x = fromX; x < fromX + STRIP; x += 1) {
        sum += at(row * width + x, channel);
        count += 1;
      }
    }
    return sum / count;
  });
}

const alpha = new Float32Array(width * height);
const backdrop = new Float32Array(width * height * 3);
for (let y = 0; y < height; y += 1) {
  const left = rowBackdrop(y, 0);
  const right = rowBackdrop(y, width - STRIP);
  for (let x = 0; x < width; x += 1) {
    const index = y * width + x;
    const t = x / (width - 1);
    let distance = 0;
    for (let channel = 0; channel < 3; channel += 1) {
      const value = (left[channel] ?? 0) * (1 - t) + (right[channel] ?? 0) * t;
      backdrop[index * 3 + channel] = value;
      distance += (at(index, channel) - value) ** 2;
    }
    alpha[index] = Math.min(1, Math.max(0, (Math.sqrt(distance) - NEAR) / (FAR - NEAR)));
  }
}

// Only what connects to the top and side edges is background: the blue tie stays part of the person.
const outside = new Uint8Array(width * height);
const queue: number[] = [];
const visit = (index: number): void => {
  if (outside[index] || (alpha[index] ?? 1) >= 1) return;
  outside[index] = 1;
  queue.push(index);
};
for (let x = 0; x < width; x += 1) visit(x);
for (let y = 0; y < height; y += 1) {
  visit(y * width);
  visit(y * width + width - 1);
}
for (let index = queue.pop(); index !== undefined; index = queue.pop()) {
  const x = index % width;
  if (x > 0) visit(index - 1);
  if (x < width - 1) visit(index + 1);
  if (index >= width) visit(index - width);
  if (index < width * (height - 1)) visit(index + width);
}

const output = Buffer.alloc(width * height * 3);
for (let index = 0; index < width * height; index += 1) {
  const a = outside[index] ? (alpha[index] ?? 1) : 1;
  let luminance = 0;
  if (a > 0) {
    // Remove the blue that shines through at the edges before turning the pixel gray.
    const weights = [0.299, 0.587, 0.114] as const;
    for (const [channel, weight] of weights.entries()) {
      const clean = (at(index, channel) - (1 - a) * (backdrop[index * 3 + channel] ?? 0)) / a;
      luminance += weight * Math.min(255, Math.max(0, clean));
    }
  }
  const tone = luminance / 255;
  for (const channel of [0, 1, 2] as const) {
    const person = CHARCOAL[channel] * (1 - tone) + CREAM[channel] * tone;
    output[index * 3 + channel] = Math.round(person * a + BACKDROP[channel] * (1 - a));
  }
}

const result = await sharp(output, { raw: { width, height, channels: 3 } })
  .webp({ quality: 88, effort: 6, smartSubsample: true })
  .toFile(join(MEDIA, 'profile-web.webp'));
console.log(`Photo: profile-web.webp ${Math.round(result.size / 1024)} KB`);
