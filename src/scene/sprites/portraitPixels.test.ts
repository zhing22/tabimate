import { describe, expect, it } from 'vitest';
import { portraitPixels } from './portraitPixels';
import type { Pixels } from './recolor';
import type { SheetInfo } from './sheet';

/** Three 1x1 frames in a row whose red is 10, 20, 30. */
const sheet: Pixels = {
  width: 3,
  height: 1,
  data: new Uint8ClampedArray([10, 0, 0, 255, 20, 0, 0, 255, 30, 0, 0, 255]),
};
const info: SheetInfo = {
  frames: [0, 1, 2].map((x) => ({ x, y: 0, w: 1, h: 1 })),
  offsets: [0, 1, 2].map(() => ({ x: 0, y: 0 })),
  tags: { walk: { from: 0, to: 1, fps: 8 }, flap: { from: 1, to: 2, fps: 12 } },
  frameWidth: 1,
  frameHeight: 1,
};
const reds = (p: Pixels) => [...p.data].filter((_, i) => i % 4 === 0);

describe('portraitPixels', () => {
  it('cuts the first frame as the still and the asked-for cycle as a strip', () => {
    const p = portraitPixels(sheet, info, 'flap');
    expect(reds(p.still)).toEqual([10]);
    expect(reds(p.strip!)).toEqual([20, 30]);
    expect(p).toMatchObject({ frames: 2, fps: 12 });
  });

  it('falls back to the walk when the sheet lacks the cycle, and to none when it has no walk', () => {
    expect(reds(portraitPixels(sheet, info, 'swim').strip!)).toEqual([10, 20]);
    const still = portraitPixels(sheet, { ...info, tags: {} }, 'walk');
    expect(still).toMatchObject({ strip: null, frames: 1 });
  });
});
