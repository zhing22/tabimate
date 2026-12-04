// The traveller for a sprite provider (v3 Step 11): one walking sheet per
// outfit, registered together with the cosmetics worn as the scene starts (the
// scene shows a later one from the next load), a ref per outfit whose name is
// known before it loads, and stills for the UI by outfit and the cosmetics
// worn now, so one unlocked during the run shows on the results at once.
import type { KAPLAYCtx } from 'kaplay';
import type { CosmeticId } from '@/config/cosmetics';
import { TRAVELLER, type OutfitId } from '@/config/outfits';
import type { PortraitImage } from '@/core/portrait';
import type { SpriteRef } from '../sprites/spriteProvider';
import { registerTravellers, travellerStill } from './sheet';

export function createTravellerSprites(k: KAPLAYCtx, cosmetics: () => readonly CosmeticId[]) {
  const refs = new Map<OutfitId, SpriteRef>();
  const stills = new Map<string, PortraitImage | null>();
  return {
    load: () => registerTravellers(k, cosmetics()),
    /** The same object every frame for an outfit. */
    ref(outfit: OutfitId): SpriteRef {
      let ref = refs.get(outfit);
      if (!ref) {
        const walk = { from: 0, to: 3, fps: TRAVELLER.walkFps };
        refs.set(outfit, (ref = { name: 'traveller/' + outfit, facesLeft: false, walk }));
      }
      return ref;
    },
    still(outfit: OutfitId): PortraitImage | null {
      const worn = cosmetics();
      const key = `${outfit}|${worn.join(',')}`;
      if (!stills.has(key)) stills.set(key, travellerStill(outfit, worn));
      return stills.get(key) ?? null;
    },
  };
}
