// Registers a recoloured sheet with Kaplay: its frames as quads and its tags
// as looping animations. Shared by the pixel sprite provider and the
// background animals (v3 Step 11).
import type { ImageSource, KAPLAYCtx, SpriteAnims } from 'kaplay';
import type { Pixels } from './recolor';
import type { SheetInfo } from './sheet';

export function registerSheet(
  k: KAPLAYCtx,
  name: string,
  image: ImageSource,
  pixels: Pick<Pixels, 'width' | 'height'>,
  sheet: SheetInfo,
): Promise<void> {
  const { width, height } = pixels;
  const frames = sheet.frames.map((f) =>
    k.quad(f.x / width, f.y / height, f.w / width, f.h / height),
  );
  const anims: SpriteAnims = {};
  for (const [tag, t] of Object.entries(sheet.tags))
    anims[tag] = { from: t.from, to: t.to, loop: true, speed: t.fps };
  return new Promise<void>((resolve, reject) => {
    k.loadSprite(name, image, { frames, anims })
      .onLoad(() => resolve())
      .onError(reject);
  });
}
