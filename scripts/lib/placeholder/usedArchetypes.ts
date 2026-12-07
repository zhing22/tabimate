// Archetypes the game can still draw beyond animals.json: every compiled
// day's (a released day is frozen with the archetypes it names) and those
// db/archetypes.json maps database taxa to. npm run art:placeholders draws
// and keeps their sheets too, so moving the last catalogue animal off an
// archetype never removes a sheet something still draws with. Pure.
import type { Movement } from '../../../src/core/types.ts';

type Uses = Map<string, Set<Movement>>;

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;
const MOVEMENTS: readonly Movement[] = ['land', 'sky', 'water'];
const asMovement = (v: unknown): Movement =>
  MOVEMENTS.includes(v as Movement) ? (v as Movement) : 'land';

function add(uses: Uses, archetype: unknown, movement: Movement): void {
  if (typeof archetype !== 'string') return;
  const set = uses.get(archetype) ?? new Set<Movement>();
  uses.set(archetype, set.add(movement));
}

/** Each archetype a day bundle's animals or the archetype map name, with how its animals move. */
export function archetypesInUse(bundles: Iterable<unknown>, archetypeFile: unknown): Uses {
  const uses: Uses = new Map();
  for (const bundle of bundles) {
    const animals = isObject(bundle) && isObject(bundle['animals']) ? bundle['animals'] : {};
    for (const art of Object.values(animals))
      if (isObject(art)) add(uses, art['archetype'], asMovement(art['movement']));
  }
  const file = isObject(archetypeFile) ? archetypeFile : {};
  for (const part of ['taxa', 'palettes'] as const) {
    const map = isObject(file[part]) ? file[part] : {};
    const names = part === 'taxa' ? Object.values(map) : Object.keys(map);
    for (const name of names) add(uses, name, 'land');
  }
  return uses;
}
