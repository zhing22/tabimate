// Which sprites the scene prepares, and when (v3 Step 6). A day with a few
// dozen possible answers has them all made up front, as before; a compiled
// day can have thousands, so each animal (with the representative a group is
// drawn as) is made when first needed: answered, restored or shown in the UI.
import { SPRITE_PRELOAD_MAX } from '@/config/render';
import type { Animal, AnimalId } from '@/core/types';
import type { SpriteProvider } from './sprites/spriteProvider';

export interface SpriteLoads {
  /** The sprites made up front (the traveller, and every animal on a small day). */
  readonly ready: Promise<void>;
  /** Resolves once these animals' sprites exist; never rejects (emoji stand in). */
  ensure(ids: Iterable<AnimalId | null>): Promise<void>;
}

export function createSpriteLoads(
  sprites: SpriteProvider,
  animals: ReadonlyMap<AnimalId, Animal>,
  preloadMax = SPRITE_PRELOAD_MAX,
): SpriteLoads {
  const upfront = animals.size <= preloadMax;
  const ready = sprites.load(upfront ? animals.values() : []);
  const settled = ready.catch(() => {});
  const made = new Map<AnimalId, Promise<void>>();

  const one = (id: AnimalId): Promise<void> => {
    const known = made.get(id);
    const animal = animals.get(id);
    if (known || !animal) return known ?? Promise.resolve();
    // A group is drawn as its representative: they are made together.
    const rep = animal.representative ? animals.get(animal.representative) : undefined;
    const group = rep ? [animal, rep] : [animal];
    const done = settled.then(() => sprites.load(group)).catch(() => {});
    for (const a of group) if (!made.has(a.id)) made.set(a.id, done);
    return done;
  };

  return {
    ready,
    ensure(ids) {
      // A small day's sprites are all on their way: the renderer draws the party once they land.
      if (upfront) return Promise.resolve();
      const wanted = [...ids].filter((id): id is AnimalId => id !== null);
      return Promise.all(wanted.map(one)).then(() => {});
    },
  };
}
