// curated.json over the generated taxa: a hand-written field always wins.
// Pure.
import type { DbRecord } from './types.ts';

/** A curated entry: any animal fields, written by hand. Keyed by id in curated.json. */
export type CuratedEntry = Readonly<Record<string, unknown>>;
export type Curated = Readonly<Record<string, CuratedEntry>>;

/** A record after the merge: the source's fields with the curated ones on top. */
export type MergedAnimal = Readonly<Record<string, unknown>> & { readonly id: string };

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

const strings = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((s): s is string => typeof s === 'string') : [];

/**
 * Aliases add up: the curated ones first, then the database's (so a game
 * animal keeps its scientific name, which players may type), each name once
 * whatever its case. A curated "removeAliases" list takes database names out.
 */
export function mergeAliases(source: unknown, curated: unknown, remove: unknown): string[] {
  const gone = new Set(strings(remove).map((n) => n.trim().toLowerCase()));
  const seen = new Set<string>();
  return [...strings(curated), ...strings(source)].filter((name) => {
    const key = name.trim().toLowerCase();
    if (gone.has(key) || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/**
 * One animal: every curated field replaces the source's, except traits, which
 * merge key by key (a hand-set diet doesn't wipe the class Wikidata gave), and
 * aliases, which add up (mergeAliases).
 */
export function mergeAnimal(
  source: DbRecord | undefined,
  curated: CuratedEntry | undefined,
  id: string,
): MergedAnimal {
  const base: Record<string, unknown> = { ...(source ?? {}) };
  const { removeAliases, ...fields } = curated ?? {};
  for (const [key, value] of Object.entries(fields)) {
    base[key] =
      key === 'traits' && isObject(value) && isObject(base.traits)
        ? { ...base.traits, ...value }
        : value;
  }
  if (curated?.aliases !== undefined || removeAliases !== undefined) {
    base.aliases = mergeAliases(source?.aliases, curated?.aliases, removeAliases);
  }
  return { ...base, id };
}

/** Every animal: the generated records merged with curated.json, plus curated-only ones (sorted by id). */
export function mergeAll(source: readonly DbRecord[], curated: Curated): MergedAnimal[] {
  const byId = new Map(source.map((r) => [r.id, r]));
  const ids = [...new Set([...byId.keys(), ...Object.keys(curated)])].sort();
  return ids.map((id) => mergeAnimal(byId.get(id), curated[id], id));
}

/**
 * curated.json seeded from animals.json: every field of every animal, all of
 * which were written (or reviewed) by hand. An existing curated.json is never
 * changed; animals added to animals.json since are appended.
 */
export function seedCurated(
  animals: readonly (Record<string, unknown> & { id: string })[],
  existing: Curated | null,
): { curated: Curated; added: string[] } {
  const out: Record<string, CuratedEntry> = { ...(existing ?? {}) };
  const added: string[] = [];
  for (const { id, ...fields } of animals) {
    if (id in out) continue;
    out[id] = fields;
    added.push(id);
  }
  return { curated: out, added };
}

/** A field where curated.json and animals.json disagree for one id. */
export interface Drift {
  readonly id: string;
  readonly field: string;
}

/**
 * Until the game reads the database, animals.json is the source of truth and
 * curated.json only a seeded copy (seedCurated never updates an entry). The
 * fields where the two now differ, so the report shows what an animals.json
 * edit didn't reach (curated always wins once the game switches).
 */
export function curatedDrift(
  animals: readonly (Record<string, unknown> & { id: string })[],
  curated: Curated,
): Drift[] {
  const out: Drift[] = [];
  for (const { id, ...fields } of animals) {
    const entry = curated[id];
    if (entry === undefined) continue;
    const keys = [...new Set([...Object.keys(fields), ...Object.keys(entry)])].sort();
    for (const field of keys) {
      if (JSON.stringify(fields[field]) !== JSON.stringify(entry[field])) out.push({ id, field });
    }
  }
  return out;
}
