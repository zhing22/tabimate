// The traveller painted (v3 Step 11): each outfit's walk frames side by side
// in one sheet the scene registers with its walk tag, and a still with its
// walk strip for the UI (the results line-up, the share image).
import type { KAPLAYCtx } from 'kaplay';
import type { CosmeticId } from '@/config/cosmetics';
import { OUTFITS, TRAVELLER, type OutfitId } from '@/config/outfits';
import { PLAYER_SIZE } from '@/config/render';
import type { PortraitImage } from '@/core/portrait';
import { makeCanvas, portraitFrom } from '../sprites/canvasArt';
import type { SpriteRef } from '../sprites/spriteProvider';
import { composeTraveller, type TravellerFrames } from './compose';

/** Every frame of one outfit side by side, as a canvas. */
export function paintTraveller({ frames, colours }: TravellerFrames): HTMLCanvasElement {
  const { width, height } = PLAYER_SIZE;
  const { canvas, ctx } = makeCanvas(width * frames.length, height);
  frames.forEach((rows, f) =>
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const colour = colours[row[x]!];
        if (!colour) continue;
        ctx.fillStyle = colour;
        ctx.fillRect(f * width + x, y, 1, 1);
      }
    }),
  );
  return canvas;
}

const walkTag = (frames: number) => ({ from: 0, to: frames - 1, fps: TRAVELLER.walkFps });

/** The traveller in an outfit as a UI still with its walk; null without a 2D canvas. */
export function travellerStill(
  outfit: OutfitId,
  cosmetics: readonly CosmeticId[] = [],
): PortraitImage | null {
  try {
    const traveller = composeTraveller(outfit, cosmetics);
    const strip = paintTraveller(traveller);
    const still = portraitFrom(
      strip,
      { x: 0, y: 0, w: PLAYER_SIZE.width, h: PLAYER_SIZE.height },
      false,
    );
    const frames = traveller.frames.length;
    return {
      ...still,
      walk: { src: strip.toDataURL('image/png'), frames, fps: TRAVELLER.walkFps },
    };
  } catch {
    return null;
  }
}

/** Registers every outfit's sheet with Kaplay; resolves to each outfit's sprite. */
export async function registerTravellers(
  k: KAPLAYCtx,
  cosmetics: readonly CosmeticId[],
): Promise<ReadonlyMap<OutfitId, SpriteRef>> {
  const refs = new Map<OutfitId, SpriteRef>();
  await Promise.all(
    OUTFITS.map(({ id }) => {
      const traveller = composeTraveller(id, cosmetics);
      const frames = traveller.frames.length;
      const name = `traveller/${id}`;
      refs.set(id, { name, facesLeft: false, walk: walkTag(frames) });
      const anims = { walk: { from: 0, to: frames - 1, loop: true, speed: TRAVELLER.walkFps } };
      return new Promise<void>((resolve, reject) => {
        k.loadSprite(name, paintTraveller(traveller), { sliceX: frames, anims })
          .onLoad(() => resolve())
          .onError(reject);
      });
    }),
  );
  return refs;
}
