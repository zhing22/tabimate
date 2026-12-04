// Watches the outfit the traveller wears (the biome mostly in view, outfitAt)
// and puffs dust when it changes while walking through a gateway (v3 Step 11);
// a restore or a cut changes it without a puff.
import type { KAPLAYCtx } from 'kaplay';
import type { World } from '../world';
import { createDustPuff } from './dustPuff';
import { outfitAt } from './outfitAt';

export function createOutfitChange(
  k: KAPLAYCtx,
  world: Pick<World, 'state' | 'player'>,
  reducedMotion: boolean,
) {
  const puff = createDustPuff(k, reducedMotion);
  let wearing = outfitAt(world.state);
  return {
    /** Once a frame, before the party is drawn. */
    update() {
      const outfit = outfitAt(world.state);
      if (outfit === wearing) return;
      if (world.player.walking) puff.start(world.player.x);
      wearing = outfit;
    },
    draw: (cameraX: number) => puff.draw(cameraX),
  };
}
