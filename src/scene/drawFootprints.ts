// A miss's footprints on the trail: two small prints each, where the party
// stood. One option object reused: no allocation per frame.
import type { DrawRectOpt, KAPLAYCtx } from 'kaplay';
import { GROUND_Y } from '@/config/render';
import type { World } from './world';

const FOOTPRINT_COLOUR = '#222034';

export function createFootprintDrawer(k: KAPLAYCtx, world: Pick<World, 'footprints'>) {
  const printPos = k.vec2(0, 0);
  const print: DrawRectOpt = {
    width: 2,
    height: 1,
    pos: printPos,
    color: k.rgb(FOOTPRINT_COLOUR),
    opacity: 0.45,
  };
  return (cameraX: number) => {
    const prints = world.footprints;
    for (let i = 0; i < prints.length; i++) {
      const x = prints[i]!;
      if (Number.isNaN(x)) continue;
      printPos.x = Math.round(x) - cameraX;
      printPos.y = GROUND_Y - 1;
      k.drawRect(print);
      printPos.x += 4;
      printPos.y = GROUND_Y + 1;
      k.drawRect(print);
    }
  };
}
