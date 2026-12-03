// One portrait made from a sheet and a palette (v3 Step 10): recoloured, cut
// into its still and its cycle strip (portraitPixels.ts), each encoded as a
// PNG. Runs in the recolour worker (recolorWorker.ts) with an OffscreenCanvas,
// or on the main thread with a plain canvas where workers can't draw.
import { TEMPLATE_KEYS, type Palette } from '@/config/render';
import { portraitPixels } from './portraitPixels';
import { recolor, type Pixels } from './recolor';
import type { SheetInfo } from './sheet';

export interface PortraitJob {
  readonly pixels: Pixels;
  readonly info: SheetInfo;
  readonly palette: Palette;
  /** The cycle to play (walk, flap or swim). */
  readonly tag: string;
}

/** A finished portrait as files: what the cache keeps and the UI shows. */
export interface PortraitBlobs {
  readonly still: Blob;
  readonly strip: Blob | null;
  readonly width: number;
  readonly height: number;
  readonly frames: number;
  readonly fps: number;
}

const imageData = ({ width, height, data }: Pixels) =>
  new ImageData(new Uint8ClampedArray(data), width, height);

/** A PNG of the pixels: OffscreenCanvas where there is one (workers), else a page canvas. */
export async function encodePng(pixels: Pixels): Promise<Blob> {
  if (typeof OffscreenCanvas !== 'undefined') {
    const canvas = new OffscreenCanvas(pixels.width, pixels.height);
    canvas.getContext('2d')!.putImageData(imageData(pixels), 0, 0);
    return canvas.convertToBlob({ type: 'image/png' });
  }
  const canvas = document.createElement('canvas');
  canvas.width = pixels.width;
  canvas.height = pixels.height;
  canvas.getContext('2d')!.putImageData(imageData(pixels), 0, 0);
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('PNG encoding failed'))),
      'image/png',
    ),
  );
}

export async function renderPortrait(
  job: PortraitJob,
  encode: (pixels: Pixels) => Promise<Blob> = encodePng,
): Promise<PortraitBlobs> {
  const { pixels } = recolor(job.pixels, TEMPLATE_KEYS, job.palette);
  const cut = portraitPixels(pixels, job.info, job.tag);
  const [still, strip] = await Promise.all([
    encode(cut.still),
    cut.strip ? encode(cut.strip) : Promise.resolve(null),
  ]);
  return {
    still,
    strip,
    width: cut.still.width,
    height: cut.still.height,
    frames: cut.frames,
    fps: cut.fps,
  };
}
