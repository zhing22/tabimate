// One Aseprite sheet as the atlas holds it (v3 Step 10): every frame in its
// full box, side by side in one row, its pixels at their Aseprite offset (the
// layout the game always drew from: src/scene/sprites/sheetLayout.ts), with
// its tags. Trimmed, packed or grid exports all come out the same. Pure.
import { parseAsepriteSheet, type FrameTag } from '../../../src/scene/sprites/sheet.ts';

export interface Rgba {
  readonly width: number;
  readonly height: number;
  /** RGBA, 4 bytes a pixel, rows top to bottom. */
  readonly data: Uint8Array;
}

export interface SheetRow {
  readonly pixels: Rgba;
  readonly frameWidth: number;
  readonly frameHeight: number;
  readonly frames: number;
  readonly tags: Readonly<Record<string, FrameTag>>;
}

/** Copies a rectangle of `from` into `to` at (dx, dy). */
function blit(
  from: Rgba,
  rect: { x: number; y: number; w: number; h: number },
  to: { width: number; data: Uint8Array },
  dx: number,
  dy: number,
) {
  for (let row = 0; row < rect.h; row++) {
    const src = ((rect.y + row) * from.width + rect.x) * 4;
    const dst = ((dy + row) * to.width + dx) * 4;
    to.data.set(from.data.subarray(src, src + rect.w * 4), dst);
  }
}

export function sheetRow(json: unknown, image: Rgba): SheetRow {
  const info = parseAsepriteSheet(json, image);
  const { frameWidth: fw, frameHeight: fh } = info;
  const width = fw * info.frames.length;
  const out = { width, height: fh, data: new Uint8Array(width * fh * 4) };
  info.frames.forEach((rect, i) => {
    const offset = info.offsets[i]!;
    blit(image, rect, out, i * fw + offset.x, offset.y);
  });
  return {
    pixels: out,
    frameWidth: fw,
    frameHeight: fh,
    frames: info.frames.length,
    tags: info.tags,
  };
}
