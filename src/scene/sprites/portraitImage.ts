// A finished portrait as the UI shows it, and its cache key (v3 Step 10).
import type { Palette } from '@/config/render';
import type { PortraitImage } from '@/core/portrait';
import { hashId } from '@/core/shard';
import type { PortraitBlobs } from './portraitRender';

/** The portrait's files as object URLs: an <img> or a CSS background can show them. */
export const imageOf = (blobs: PortraitBlobs): PortraitImage => ({
  src: URL.createObjectURL(blobs.still),
  width: blobs.width,
  height: blobs.height,
  facesLeft: false,
  ...(blobs.strip
    ? { walk: { src: URL.createObjectURL(blobs.strip), frames: blobs.frames, fps: blobs.fps } }
    : {}),
});

/**
 * A portrait's key: the animal, shiny or not, and a version made of its
 * palette, its sheet's version (atlas and place) and its cycle, so a change to
 * any of them makes the portrait again.
 */
export function portraitKey(
  id: string,
  shiny: boolean,
  palette: Palette,
  sheet: string,
  tag: string,
): string {
  const version = hashId(JSON.stringify([palette, sheet, tag])).toString(36);
  return `${id}/${shiny ? 'shiny' : 'plain'}/${version}`;
}
