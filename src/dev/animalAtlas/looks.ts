// The Animal atlas's looks: some 80,000 animals draw with only a few hundred
// sheet-and-colour pairs, so each pair (a look) is one stand-in animal whose
// portrait the game's own code makes once (scene/sprites/stillPortraits.ts,
// the recolour worker and the portrait cache) and every animal with that look
// shares. A group's look stands for a group, so it is drawn plainer.
import type { AnimalArt, Palette } from '@/config/render';
import type { HexColour } from '@/config/colour';
import type { Animal, AnimalLookup } from '@/core/types';
import type { AtlasAnimal } from './catalogueFormat';

export interface Looks {
  /** The look's stand-in, by the animal's id. */
  readonly of: (id: string) => Animal | undefined;
  /** Every stand-in (and a plain look's representative), for the portrait maker. */
  readonly animals: AnimalLookup;
  /** The colours each stand-in wears. */
  readonly art: Map<string, AnimalArt>;
  readonly count: number;
}

const lookKey = (a: AtlasAnimal) =>
  `${a.archetype}|${a.palette}|${a.override}|${a.plain ? 1 : 0}|${a.movement}`;

function standIn(id: string, a: AtlasAnimal, group: boolean): Animal {
  return {
    id,
    display: a.archetype,
    aliases: [],
    archetype: a.archetype,
    movement: a.movement,
    size: 'M',
    tint: '#808080',
    emoji: a.emoji,
    kind: group ? 'group' : 'species',
    ...(group ? { representative: `${id}/rep` } : {}),
  };
}

/** One look per sheet, palette, override, plainness and movement; an animal without a palette has none. */
export function buildLooks(
  animals: readonly AtlasAnimal[],
  palettes: ReadonlyMap<string, Palette>,
): Looks {
  const byKey = new Map<string, Animal>();
  const byId = new Map<string, Animal>();
  const lookup = new Map<string, Animal>();
  const art = new Map<string, AnimalArt>();
  for (const a of animals) {
    if (!a.palette || !palettes.has(a.palette)) continue;
    const key = lookKey(a);
    let look = byKey.get(key);
    if (!look) {
      const id = `look:${byKey.size}`;
      look = standIn(id, a, a.plain);
      const colours: AnimalArt = {
        palette: a.palette,
        ...(a.override
          ? { paletteOverride: JSON.parse(a.override) as Partial<Record<number, HexColour>> }
          : {}),
      };
      byKey.set(key, look);
      lookup.set(id, look);
      if (a.plain) {
        const rep = standIn(`${id}/rep`, a, false);
        lookup.set(rep.id, rep);
        art.set(rep.id, colours);
      } else art.set(id, colours);
    }
    byId.set(a.id, look);
  }
  return { of: (id) => byId.get(id), animals: lookup, art, count: byKey.size };
}
