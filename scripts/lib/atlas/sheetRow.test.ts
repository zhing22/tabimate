import { describe, expect, it } from 'vitest';
import { sheetRow, type Rgba } from './sheetRow';

/** A w x h image whose pixel (x, y) has red = x + 10y, so moves are easy to check. */
function image(width: number, height: number): Rgba {
  const data = new Uint8Array(width * height * 4);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      data[i] = x + 10 * y;
      data[i + 3] = 255;
    }
  return { width, height, data };
}
const red = (img: Rgba, x: number, y: number) => img.data[(y * img.width + x) * 4];

describe('sheetRow', () => {
  it('lays a grid export out as one row of frames, with its tags', () => {
    // Two 2x2 frames stacked vertically in a 2x4 image.
    const json = {
      frames: [
        { frame: { x: 0, y: 0, w: 2, h: 2 }, duration: 100 },
        { frame: { x: 0, y: 2, w: 2, h: 2 }, duration: 100 },
      ],
      meta: { frameTags: [{ name: 'walk', from: 0, to: 1 }] },
    };
    const row = sheetRow(json, image(2, 4));
    expect(row).toMatchObject({ frameWidth: 2, frameHeight: 2, frames: 2 });
    expect(row.pixels.width).toBe(4);
    expect(red(row.pixels, 2, 0)).toBe(20); // frame 1's top-left came from (0, 2)
    expect(row.tags.walk).toEqual({ from: 0, to: 1, fps: 10 });
  });

  it('puts a trimmed frame back at its offset in its full box', () => {
    const json = {
      frames: [
        {
          frame: { x: 0, y: 0, w: 1, h: 1 },
          spriteSourceSize: { x: 1, y: 1, w: 1, h: 1 },
          sourceSize: { w: 3, h: 3 },
        },
      ],
    };
    const row = sheetRow(json, image(1, 1));
    expect(row).toMatchObject({ frameWidth: 3, frameHeight: 3, frames: 1 });
    expect(row.pixels.data[(1 * 3 + 1) * 4 + 3]).toBe(255);
    expect(row.pixels.data[3]).toBe(0); // the rest of the box is clear
  });
});
