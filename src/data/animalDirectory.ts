// The animal directory (core/animalDirectory.ts, v3 Step 6): today's animals,
// the catalogue (animals.json, loaded when first asked for) and name shards
// (data/animals/{n}.json, by core/shard.ts), cached in memory. What it has
// loaded lives in growing maps, so portraits made earlier see later finds.
import { ANIMAL_SHARD_COUNT, CATALOGUE_FILE } from '@/config/days';
import type { AnimalArt, Palette } from '@/config/render';
import type { AnimalDirectory } from '@/core/animalDirectory';
import type { DayArt } from '@/core/puzzleSource';
import { shardOf } from '@/core/shard';
import type { Animal, AnimalId, AnimalLookup } from '@/core/types';
import { asAnimalEntry } from './dayBundle';
import { MISSING, type JsonLoader } from './jsonLoader';
import { createJsonReader, type JsonObject } from './jsonReader';
import { readAnimal } from './readAnimal';
import { validateAnimals } from './validate';
import { validateAnimalArt, validatePalettes } from './validateArt';
import { PALETTES_FILE } from './spriteArtSource';

export const shardFile = (n: number): string => `data/animals/${n}.json`;

export interface Directory extends AnimalDirectory {
  /** Every animal loaded so far (grows): what portraits look representatives up in. */
  readonly known: AnimalLookup;
  /** What lookup(ids) gives, from what is loaded now, without waiting. */
  current(ids: Iterable<AnimalId>): AnimalLookup;
  /** Their palette names, and the palettes (grow); loadArt fills in the catalogue's. */
  readonly art: ReadonlyMap<AnimalId, AnimalArt>;
  readonly palettes: ReadonlyMap<string, Palette>;
  /**
   * Resolves once today's animals have their art: at once for a compiled day
   * (its bundle has it), else after animals.json and palettes.json. Never rejects.
   */
  artReady(): Promise<void>;
}

export interface DirectoryOptions {
  readonly loader: JsonLoader;
  readonly today: AnimalLookup;
  /** A compiled day's own art; null when animals.json has it. */
  readonly todayArt: DayArt | null;
  readonly shardCount?: number;
}

export function createAnimalDirectory(options: DirectoryOptions): Directory {
  const { loader, shardCount = ANIMAL_SHARD_COUNT } = options;
  const known = new Map<AnimalId, Animal>(options.today);
  const art = new Map<AnimalId, AnimalArt>(options.todayArt?.art ?? []);
  const palettes = new Map<string, Palette>(options.todayArt?.palettes ?? []);
  const catalogueIds = new Set<AnimalId>();
  let warned = false;
  const warn = (error: unknown) => {
    if (!warned) console.warn('Some animals could not be loaded', error);
    warned = true;
  };

  /** Adds entries (animals.json-shaped) the lookup lacks, with their art. */
  function add(entries: readonly JsonObject[], file: string, replace: boolean) {
    const r = createJsonReader(file);
    for (const entry of entries) {
      const animal = readAnimal(r, entry, String(entry.id));
      if (replace || !known.has(animal.id)) known.set(animal.id, animal);
    }
    for (const [id, colours] of validateAnimalArt(entries, file, palettes)) {
      if (replace || !art.has(id)) art.set(id, colours);
    }
  }

  let base: Promise<void> | null = null;
  /** palettes.json and the catalogue; the catalogue's entries win (its groups are the sets'). */
  const loadBase = () =>
    (base ??= (async () => {
      const [paletteJson, catalogue] = await Promise.all(
        [PALETTES_FILE, CATALOGUE_FILE].map((f) => loader.load(f)),
      );
      if (paletteJson !== MISSING)
        for (const [name, p] of validatePalettes(paletteJson, PALETTES_FILE)) palettes.set(name, p);
      if (catalogue === MISSING) return;
      for (const id of validateAnimals(catalogue, CATALOGUE_FILE).keys()) catalogueIds.add(id);
      add(catalogue as JsonObject[], CATALOGUE_FILE, true);
    })().catch((error: unknown) => {
      base = null;
      warn(error);
    }));

  const shards = new Map<number, Promise<void>>();
  const loadShard = (n: number) => {
    let done = shards.get(n);
    if (!done) {
      const file = shardFile(n);
      done = loader.load(file).then((json) => {
        if (json === MISSING) return;
        const entries = Object.entries(createJsonReader(file).object(json, ''));
        add(
          entries.map(([id, fields]) => asAnimalEntry(id, fields as JsonObject)),
          file,
          false,
        );
      });
      done.catch((error: unknown) => {
        shards.delete(n);
        warn(error);
      });
      shards.set(n, done);
    }
    return done.catch(() => {});
  };

  /** The nearest catalogue animal above this one, or undefined. */
  const catalogueParent = (animal: Animal): AnimalId | undefined => {
    const seen = new Set([animal.id]);
    for (let p = animal.parent; p && !seen.has(p); p = known.get(p)?.parent) {
      if (catalogueIds.has(p)) return p;
      seen.add(p);
    }
    return undefined;
  };

  /**
   * The catalogue and these animals: what the Journal lists. Each other animal
   * hangs under its nearest catalogue group, as in the shards, so the sets see
   * where it belongs and the database's groups in between stay out of the list.
   */
  const view = (ids: readonly AnimalId[]): AnimalLookup => {
    const out = new Map<AnimalId, Animal>();
    for (const id of catalogueIds) out.set(id, known.get(id)!);
    for (const id of ids) {
      const animal = known.get(id);
      if (!animal || out.has(id)) continue;
      const regrouped: { -readonly [K in keyof Animal]: Animal[K] } = { ...animal };
      const parent = catalogueParent(animal);
      if (parent) regrouped.parent = parent;
      else delete regrouped.parent;
      out.set(id, regrouped);
    }
    return out;
  };

  /** Loads the shards holding these ids, where they aren't known yet. */
  const fetchIds = (ids: Iterable<AnimalId>) =>
    Promise.all(
      [
        ...new Set([...ids].filter((id) => !known.has(id)).map((id) => shardOf(id, shardCount))),
      ].map(loadShard),
    );

  return {
    known,
    current: (ids) => view([...ids]),
    art,
    palettes,
    artReady: async () => {
      if (!options.todayArt) await loadBase();
    },
    async lookup(ids) {
      const wanted = [...ids];
      await loadBase();
      await fetchIds(wanted);
      // A group is drawn as its representative, which may sit in another shard.
      await fetchIds(wanted.flatMap((id) => known.get(id)?.representative ?? []));
      return view(wanted);
    },
  };
}
