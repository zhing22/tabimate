// The live scene's background animals (v3 Step 11): the drawer, given the
// day's seed and today's answers that can appear among them.
import type { KAPLAYCtx } from 'kaplay';
import { hashId } from '@/core/shard';
import type { Animal, AnimalId, DateKey } from '@/core/types';
import type { LoadedSheet } from '../sprites/sheetImages';
import { createAmbientSprites } from './ambientSprites';
import { createAmbientDrawer } from './drawAmbient';
import type { TodayAnimal } from './slots';

export function backgroundAnimals(
  k: KAPLAYCtx,
  deps: {
    readonly animals: ReadonlyMap<AnimalId, Animal>;
    readonly puzzleDate: DateKey;
    readonly loadSheet?: (archetype: string) => Promise<LoadedSheet>;
  },
  reducedMotion: boolean,
) {
  // Today's species, one per archetype: a familiar face now and then.
  const today = new Map<string, TodayAnimal>();
  for (const a of deps.animals.values())
    if (a.kind === 'species' && !today.has(a.archetype))
      today.set(a.archetype, { archetype: a.archetype, movement: a.movement });
  return createAmbientDrawer(k, {
    sprites: createAmbientSprites(
      k,
      deps.loadSheet ?? (() => Promise.reject(new Error('no sheets'))),
    ),
    seed: hashId(deps.puzzleDate),
    today: [...today.values()],
    reducedMotion,
  });
}
