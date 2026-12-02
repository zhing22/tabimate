// A compiled day (v3 Step 6, public/data/days/{date}.json, written by npm run
// puzzles:compile): the day's prompts with their answers' names and levels,
// the art of just those animals (and of the groups and representatives they
// need), and the palettes they use. Read with the same checks as the older
// puzzle and animals files, so the compiler and the game agree on what is valid.
import type { AnimalArt } from '@/config/render';
import type { AnimalLookup, DateKey, Puzzle } from '@/core/types';
import { createJsonReader, field, item, type JsonObject, type JsonReader } from './jsonReader';
import { validateAnimals, validatePuzzle } from './validate';
import { validateAnimalArt, validatePalettes, type PaletteRegistry } from './validateArt';
import { readEncounters } from './validateEncounters';

export const dayBundleFile = (key: DateKey): string => `data/days/${key}.json`;

export interface DayBundle {
  readonly puzzle: Puzzle;
  /** Every animal the day needs: the answers, their groups and representatives. */
  readonly animals: AnimalLookup;
  readonly art: ReadonlyMap<string, AnimalArt>;
  readonly palettes: PaletteRegistry;
}

export interface DayBundleContext {
  readonly file: string;
  readonly key: DateKey;
  readonly warn?: ((message: string) => void) | undefined;
}

const NAMING = ['display', 'aliases', 'kind', 'parent'] as const;

/** id -> its names, from the answers (which must agree) and the related animals. */
function namesOf(r: JsonReader, o: JsonObject): Map<string, JsonObject> {
  const names = new Map<string, JsonObject>();
  r.array(o.prompts, 'prompts').forEach((p, i) => {
    const path = field(item('prompts', i), 'answers');
    r.array(r.object(p, item('prompts', i)).answers, path).forEach((a, j) => {
      const answer = r.object(a, item(path, j));
      const id = r.string(answer.id, field(item(path, j), 'id'));
      const named = Object.fromEntries(NAMING.map((k) => [k, answer[k]]));
      const before = names.get(id);
      if (before && JSON.stringify(before) !== JSON.stringify(named)) {
        r.fail(item(path, j), `"${id}" is named differently on another prompt`);
      }
      names.set(id, named);
    });
  });
  for (const [id, value] of Object.entries(r.object(o.related ?? {}, 'related'))) {
    names.set(id, { aliases: [], ...r.object(value, field('related', id)) });
  }
  return names;
}

/**
 * A bundle or shard entry as an animals.json one: its class (all a day needs of
 * its traits, for the Journal's sets) back under traits.
 */
export function asAnimalEntry(id: string, fields: JsonObject): JsonObject {
  const { class: cls, ...rest } = fields;
  return { id, aliases: [], ...rest, ...(cls === undefined ? {} : { traits: { class: cls } }) };
}

/** The bundle's animals as animals.json entries, for the shared validators. */
function animalEntries(r: JsonReader, o: JsonObject): JsonObject[] {
  const names = namesOf(r, o);
  const art = r.object(o.animals, 'animals');
  return Object.entries(art).map(([id, value]) => {
    const fields = r.object(value, field('animals', id));
    const named =
      names.get(id) ?? r.fail(field('animals', id), 'is on no prompt and not in related');
    return asAnimalEntry(id, { ...named, ...fields });
  });
}

/** The prompts in the older puzzle files' shape, for validatePuzzle. */
const puzzleJson = (r: JsonReader, o: JsonObject) => ({
  date: o.date,
  number: o.number,
  prompts: r.array(o.prompts, 'prompts').map((value) => {
    const p = value as JsonObject;
    const answers = p.answers as readonly JsonObject[];
    return {
      id: p.id,
      text: p.text,
      category: p.category,
      answers: answers.map((a) => ({ animalId: a.id, level: a.level })),
    };
  }),
});

export function readDayBundle(json: unknown, context: DayBundleContext): DayBundle {
  const { file } = context;
  const r = createJsonReader(file);
  const o = r.object(json, '');
  const entries = animalEntries(r, o);
  const animals = validateAnimals(entries, file);
  const palettes = validatePalettes(o.palettes ?? {}, `${file} (palettes)`);
  const art = validateAnimalArt(entries, file, palettes);
  const prompts = validatePuzzle(puzzleJson(r, o), { ...context, animals });
  // Days compiled before encounters existed have none.
  const puzzle =
    o.encounters === undefined
      ? prompts
      : { ...prompts, encounters: readEncounters(r, o.encounters, prompts) };
  return { puzzle, animals, art, palettes };
}
