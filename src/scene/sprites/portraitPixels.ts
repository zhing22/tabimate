// A portrait's pixels from a recoloured sheet (v3 Step 10): its first frame as
// the still, and the frames of one cycle (how it moves; its walk if the sheet
// lacks that) side by side as the strip the UI plays. Pure, so the recolour
// worker and the main-thread fallback cut portraits the same way.
import type { Pixels } from './recolor';
import type { SheetInfo } from './sheet';

export interface PortraitPixels {
  readonly still: Pixels;
  /** The cycle's frames in a row, or null when the sheet has no such tag. */
  readonly strip: Pixels | null;
  readonly frames: number;
  readonly fps: number;
}

/** Copies frames [from, to] of the sheet into one row. */
function frames(sheet: Pixels, info: SheetInfo, from: number, to: number): Pixels {
  const { frameWidth: w, frameHeight: h } = info;
  const count = to - from + 1;
  const data = new Uint8ClampedArray(w * count * h * 4);
  for (let i = 0; i < count; i++) {
    const f = info.frames[from + i]!;
    for (let row = 0; row < Math.min(h, f.h); row++) {
      const src = ((f.y + row) * sheet.width + f.x) * 4;
      const dst = (row * w * count + i * w) * 4;
      data.set(sheet.data.subarray(src, src + Math.min(w, f.w) * 4), dst);
    }
  }
  return { width: w * count, height: h, data };
}

export function portraitPixels(sheet: Pixels, info: SheetInfo, tag: string): PortraitPixels {
  const cycle = info.tags[tag] ?? info.tags.walk;
  return {
    still: frames(sheet, info, 0, 0),
    strip: cycle ? frames(sheet, info, cycle.from, cycle.to) : null,
    frames: cycle ? cycle.to - cycle.from + 1 : 1,
    fps: cycle?.fps ?? 0,
  };
}
