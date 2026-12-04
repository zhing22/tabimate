import type { KAPLAYCtx } from 'kaplay';
import type { CosmeticId } from '@/config/cosmetics';
import { BIOMES } from '@/config/biomes';
import { SIZE_PX } from '@/config/render';
import type { PortraitImage } from '@/core/portrait';
import type { Animal } from '@/core/types';
import { hardenAlpha, makeCanvas, outline, portraitFrom } from './canvasArt';
import { createTravellerSprites } from '../traveller/travellerSprites';
import type { SpriteProvider, SpriteRef } from './spriteProvider';

const EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
const SHINY_OUTLINE = '#fbf236';
// 1 px each side for the shiny outline, so both versions are the same size.
const PAD = 1;

/** The animal's emoji drawn at its size class in native px, with hard pixel edges. */
function emojiCanvas(animal: Animal, shiny: boolean): HTMLCanvasElement {
  const px = SIZE_PX[animal.size];
  const size = px + PAD * 2;
  const { canvas, ctx } = makeCanvas(size, size);
  ctx.font = `${px}px ${EMOJI_FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(animal.emoji, size / 2, size / 2 + 1);
  hardenAlpha(ctx, size, size);
  return shiny ? outline(canvas, SHINY_OUTLINE) : canvas;
}

const nameFor = (animal: Animal, shiny: boolean) => `emoji/${animal.id}${shiny ? '/shiny' : ''}`;

/** Each animal's plain and shiny refs, made once so the frame loop gets the same object. */
function emojiRefs() {
  const refs = new Map<Animal, readonly [plain: SpriteRef, shiny: SpriteRef]>();
  return (animal: Animal, shiny: boolean): SpriteRef => {
    let pair = refs.get(animal);
    if (!pair) {
      // Most animal emoji are drawn looking left.
      pair = [
        { name: nameFor(animal, false), facesLeft: true },
        { name: nameFor(animal, true), facesLeft: true },
      ];
      refs.set(animal, pair);
    }
    return pair[shiny ? 1 : 0];
  };
}

/**
 * The emoji pictures registered with Kaplay, kept so the UI's portraits are
 * the same pictures the scene draws (each portrait made once).
 */
function emojiPictures(k: KAPLAYCtx) {
  const canvases = new Map<string, HTMLCanvasElement>();
  const portraits = new Map<string, PortraitImage>();
  return {
    register(name: string, canvas: HTMLCanvasElement) {
      canvases.set(name, canvas);
      return new Promise<void>((resolve, reject) => {
        k.loadSprite(name, canvas)
          .onLoad(() => resolve())
          .onError(reject);
      });
    },
    portrait(ref: SpriteRef): PortraitImage | null {
      let image = portraits.get(ref.name);
      const canvas = canvases.get(ref.name);
      if (!image && canvas) {
        const whole = { x: 0, y: 0, w: canvas.width, h: canvas.height };
        portraits.set(ref.name, (image = portraitFrom(canvas, whole, ref.facesLeft)));
      }
      return image ?? null;
    },
  };
}

/**
 * Placeholder art: each animal is its emoji, rendered small and scaled up like
 * pixel art. Shiny (level 5) adds a gold outline until palettes arrive (8b).
 */
export function createEmojiSpriteProvider(
  k: KAPLAYCtx,
  /** Achievement cosmetics the traveller wears (v3 Step 11), as they stand when asked. */
  cosmetics: () => readonly CosmeticId[] = () => [],
): SpriteProvider {
  const traveller = createTravellerSprites(k, cosmetics);
  const refFor = emojiRefs();
  const pictures = emojiPictures(k);
  return {
    async load(animals) {
      const jobs: Promise<unknown>[] = [traveller.load()];
      for (const animal of animals) {
        for (const shiny of [false, true]) {
          jobs.push(pictures.register(nameFor(animal, shiny), emojiCanvas(animal, shiny)));
        }
      }
      await Promise.all(jobs);
    },
    spriteFor: refFor,
    playerSprite: (outfit) => traveller.ref(outfit),
    portrait: (animal, shiny, outfit = BIOMES[0].outfit) =>
      animal ? pictures.portrait(refFor(animal, shiny)) : traveller.still(outfit),
  };
}
