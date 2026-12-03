// The animal database as the game sees it (v3 Step 6): db/taxa.jsonl.gz with
// curated.json on top (scripts/db/merge.ts), each animal's resolved traits
// (db/traits.jsonl.gz) and art (inheritArt.ts), read with the game's own
// animal reader, so anything the compiler puts in a bundle is valid game data.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { DB_PATHS } from '../../src/config/db.ts';
import type { Animal, AnimalTraits } from '../../src/core/types.ts';
import { createJsonReader } from '../../src/data/jsonReader.ts';
import { readAnimal, WIKI_LINK } from '../../src/data/readAnimal.ts';
import { readJsonOr, readTaxa } from '../db/files.ts';
import { mergeAll, type Curated, type MergedAnimal } from '../db/merge.ts';
import type { DbRecord } from '../db/types.ts';
import { archetypeMapOf, type ArchetypeFile } from './archetypeMap.ts';
import { readArchetypes } from './files.ts';
import { artFor, type Art, type ArtNode } from './inheritArt.ts';
import { tidyDb } from './tidyDb.ts';

export interface DbAnimal {
  readonly animal: Animal;
  /** Palette names and the rest of the look; the Animal has the shared fields. */
  readonly art: Art;
  /** Higher is better known: [English Wikipedia pageviews, sitelinks]. */
  readonly popularity: readonly number[];
  /** Has a curated.json entry (a game animal, or a person's fix). */
  readonly curated: boolean;
  readonly scientific?: string;
}

export interface DbInput {
  readonly records: readonly DbRecord[];
  readonly traits: ReadonlyMap<string, AnimalTraits>;
  readonly curated: Curated;
  /** db/archetypes.json (v3 Step 10); none in tests that leave it out. */
  readonly archetypes?: ArchetypeFile;
}

const ART_KEYS = [
  'archetype',
  'movement',
  'size',
  'tint',
  'emoji',
  'palette',
  'shinyPalette',
  'paletteOverride',
];

/** The fields of `from` named in `keys` that are set. */
function pick(from: object, keys: readonly string[]): Record<string, unknown> {
  const o = from as Readonly<Record<string, unknown>>;
  return Object.fromEntries(
    keys.filter((k) => o[k] !== undefined && o[k] !== null).map((k) => [k, o[k]]),
  );
}

const str = (v: unknown): string | undefined => (typeof v === 'string' ? v : undefined);

function artNode(m: MergedAnimal, traits: AnimalTraits | undefined): ArtNode {
  return {
    id: m.id,
    parent: str(m.parent),
    representative: str(m.representative),
    class: traits?.class,
    scientific: str(m.scientific),
    bodySize: traits?.size,
    own: pick(m, ART_KEYS),
  };
}

/** The animals.json-shaped entry the game's reader checks. */
function entry(m: MergedAnimal, art: Art, traits: AnimalTraits | undefined) {
  const wiki = str(m.wiki);
  return {
    ...pick(m, ['id', 'display', 'aliases', 'kind', 'parent', 'representative']),
    ...pick(art, ['archetype', 'movement', 'size', 'tint', 'emoji']),
    ...pick(m, ['description', 'descriptionReviewed']),
    ...(wiki && WIKI_LINK.test(wiki) ? { wiki } : {}),
    ...(traits && Object.keys(traits).length > 0 ? { traits } : {}),
  };
}

/**
 * Every animal, checked (one problem line for each the game's reader
 * refuses), with clashing names and misplaced representatives fixed (tidyDb.ts).
 */
export function buildDbAnimals(input: DbInput): {
  animals: Map<string, DbAnimal>;
  problems: string[];
  notes: string[];
} {
  const merged = mergeAll(input.records, input.curated);
  const traitsOf = (m: MergedAnimal) =>
    input.traits.get(m.id) ?? (m.traits as AnimalTraits | undefined);
  const nodes = new Map(merged.map((m) => [m.id, artNode(m, traitsOf(m))]));
  const sitelinks = new Map(merged.map((m) => [m.id, m.sitelinks]));
  const map = archetypeMapOf(input.archetypes, nodes, (id) => sitelinks.get(id));
  const r = createJsonReader('database');
  const animals = new Map<string, DbAnimal>();
  const problems: string[] = [];
  for (const m of merged) {
    const art = artFor(nodes.get(m.id)!, nodes, map);
    try {
      const animal = readAnimal(r, entry(m, art, traitsOf(m)), m.id);
      const views = typeof m.pageviews === 'number' ? m.pageviews : -1;
      const sitelinks = typeof m.sitelinks === 'number' ? m.sitelinks : -1;
      const scientific = str(m.scientific);
      const curated = Object.hasOwn(input.curated, m.id);
      animals.set(m.id, {
        animal,
        art,
        popularity: [views, sitelinks],
        curated,
        ...(scientific ? { scientific } : {}),
      });
    } catch (error) {
      problems.push(error instanceof Error ? error.message : String(error));
    }
  }
  const { db, notes } = tidyDb(animals);
  return { animals: db, problems, notes };
}

export function readTraitsFile(path: string): Map<string, AnimalTraits> {
  const lines = gunzipSync(readFileSync(path)).toString('utf8').split('\n');
  return new Map(
    lines
      .filter((line) => line.trim() !== '')
      .map((line) => JSON.parse(line) as { id: string; traits: AnimalTraits })
      .map((row) => [row.id, row.traits]),
  );
}

/** The committed database (db/), as built by npm run db:build and db:traits. */
export const loadDbAnimals = () =>
  buildDbAnimals({
    records: readTaxa(DB_PATHS.taxa),
    traits: readTraitsFile(DB_PATHS.traits),
    curated: readJsonOr<Curated>(DB_PATHS.curated, {}),
    archetypes: readArchetypes(),
  });
