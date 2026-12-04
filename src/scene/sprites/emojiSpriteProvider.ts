import type { KAPLAYCtx } from 'kaplay';
import type { CosmeticId } from '@/config/cosmetics';
import { BIOMES } from '@/config/biomes';
import { TRAVELLER, type OutfitId } from '@/config/outfits';
import { SIZE_PX } from '@/config/render';
import type { PortraitImage } from '@/core/portrait';
import type { Animal } from '@/core/types';
import { hardenAlpha, makeCanvas, outline, portraitFrom } from './canvasArt';
import { registerTravellers, travellerStill } from '../traveller/sheet';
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

/**
 * Placeholder art: each animal is its emoji, rendered small and scaled up like
 * pixel art. Shiny (level 5) adds a gold outline until palettes arrive (8b).
 */
export function createEmojiSpriteProvider(
  k: KAPLAYCtx,
  /** Achievement cosmetics the traveller wears (v3 Step 11). */
  cosmetics: readonly CosmeticId[] = [],
): SpriteProvider {
  // The traveller, one walking sheet per outfit (v3 Step 11): its name is known before it loads.
  const travellers = new Map<OutfitId, SpriteRef>();
  const travellerRef = (outfit: OutfitId): SpriteRef => {
    let ref = travellers.get(outfit);
    if (!ref) {
      const walk = { from: 0, to: 3, fps: TRAVELLER.walkFps };
      travellers.set(outfit, (ref = { name: 'traveller/' + outfit, facesLeft: false, walk }));
    }
    return ref;
  };
  const stills = new Map<OutfitId, PortraitImage | null>();
  // Made once per animal, so the frame loop gets the same object every time.
  const refs = new Map<Animal, readonly [plain: SpriteRef, shiny: SpriteRef]>();
  const refFor = (animal: Animal, shiny: boolean): SpriteRef => {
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

  // Kept for portraits: the same pictures the scene draws.
  const canvases = new Map<string, HTMLCanvasElement>();
  const portraits = new Map<string, PortraitImage>();
  const register = (name: string, canvas: HTMLCanvasElement) => {
    canvases.set(name, canvas);
    return registerSprite(name, canvas);
  };
  const registerSprite = (name: string, canvas: HTMLCanvasElement) =>
    new Promise<void>((resolve, reject) => {
      k.loadSprite(name, canvas)
        .onLoad(() => resolve())
        .onError(reject);
    });

  return {
    async load(animals) {
      const jobs: Promise<unknown>[] = [registerTravellers(k, cosmetics)];
      for (const animal of animals) {
        for (const shiny of [false, true]) {
          jobs.push(register(nameFor(animal, shiny), emojiCanvas(animal, shiny)));
        }
      }
      await Promise.all(jobs);
    },
    spriteFor: refFor,
    playerSprite: travellerRef,
    portrait(animal, shiny, outfit = BIOMES[0].outfit) {
      if (!animal) {
        if (!stills.has(outfit)) stills.set(outfit, travellerStill(outfit, cosmetics));
        return stills.get(outfit) ?? null;
      }
      const ref = refFor(animal, shiny);
      let image = portraits.get(ref.name);
      if (!image) {
        const canvas = canvases.get(ref.name);
        if (!canvas) return null;
        image = portraitFrom(
          canvas,
          { x: 0, y: 0, w: canvas.width, h: canvas.height },
          ref.facesLeft,
        );
        portraits.set(ref.name, image);
      }
      return image;
    },
  };
}
