// Stable ids for database records. Saves, puzzles and the Journal refer to
// animals by id, so an id never changes: animals.json's ids are matched onto
// taxa and kept, a previous build's ids are reused, and only a taxon seen for
// the first time gets a new one. Pure.
import { nameKey } from './names.ts';

/** An animals.json entry, with the scientific name of its Wikipedia article's item where known. */
export interface OldAnimal {
  readonly id: string;
  readonly display: string;
  readonly kind: 'species' | 'group';
  /** Its Wikipedia article's Wikidata item: the surest match, when that item is a kept taxon. */
  readonly qid: string | null;
  readonly scientific: string | null;
}

/** A kept taxon, as the id step sees it. */
export interface IdCandidate {
  readonly qid: string;
  readonly kind: 'species' | 'group';
  readonly scientific: string | null;
  readonly display: string;
  /** Every common name, display included. */
  readonly names: readonly string[];
}

export interface OldMatch {
  /** QID -> the old id it keeps. */
  readonly byQid: ReadonlyMap<string, string>;
  readonly how: ReadonlyMap<string, 'qid' | 'scientific' | 'name'>;
  /** Old animals with no taxon: they stay curated-only records. */
  readonly unmatched: readonly {
    readonly old: OldAnimal;
    readonly candidates: readonly string[];
  }[];
}

const index = (items: readonly IdCandidate[], keys: (c: IdCandidate) => readonly string[]) => {
  const out = new Map<string, IdCandidate[]>();
  for (const c of items) {
    for (const key of new Set(keys(c))) out.set(key, [...(out.get(key) ?? []), c]);
  }
  return out;
};

/**
 * Old ids onto taxa: by scientific name first, then by display name against
 * every common name, preferring the same kind (species or group) and an
 * exact display. A taxon takes one old id; anything left over or still
 * ambiguous is listed for a person to settle in curated.json.
 */
export function matchOldIds(olds: readonly OldAnimal[], taxa: readonly IdCandidate[]): OldMatch {
  const bySci = index(taxa, (c) => (c.scientific === null ? [] : [nameKey(c.scientific)]));
  const byName = index(taxa, (c) => c.names.map(nameKey));
  const byQid = new Map<string, string>();
  const how = new Map<string, 'qid' | 'scientific' | 'name'>();
  const unmatched: { old: OldAnimal; candidates: string[] }[] = [];
  const free = (c: IdCandidate) => !byQid.has(c.qid);
  // Never across kinds: an old species only ever keeps a species, a group a
  // group. A match of the other kind goes on the unmatched list for a person.
  const sameKind = (c: IdCandidate, old: OldAnimal) => c.kind === old.kind;
  const pick = (list: readonly IdCandidate[], old: OldAnimal) => {
    const pool = list.filter((c) => free(c) && sameKind(c, old));
    if (pool.length === 1) return pool[0];
    const exact = pool.filter((c) => nameKey(c.display) === nameKey(old.display));
    return exact.length === 1 ? exact[0] : undefined;
  };
  // The article's own item first, then every scientific match, so a weaker match
  // can't take a taxon another old id owns.
  const taxonByQid = new Map(taxa.map((c) => [c.qid, c]));
  const sciPass: OldAnimal[] = [];
  for (const old of olds) {
    const own = old.qid === null ? undefined : taxonByQid.get(old.qid);
    if (own && free(own) && sameKind(own, old)) {
      byQid.set(own.qid, old.id);
      how.set(old.id, 'qid');
    } else sciPass.push(old);
  }
  const rest: OldAnimal[] = [];
  for (const old of sciPass) {
    const hit =
      old.scientific === null ? undefined : pick(bySci.get(nameKey(old.scientific)) ?? [], old);
    if (hit) {
      byQid.set(hit.qid, old.id);
      how.set(old.id, 'scientific');
    } else rest.push(old);
  }
  for (const old of rest) {
    const list = byName.get(nameKey(old.display)) ?? [];
    const hit = pick(list, old);
    if (hit) {
      byQid.set(hit.qid, old.id);
      how.set(old.id, 'name');
    } else unmatched.push({ old, candidates: list.filter(free).map((c) => c.qid) });
  }
  return { byQid, how, unmatched };
}

/** "Rüppell's fox" -> "ruppells-fox". Words, not normalize(): no singularising. */
export const slug = (name: string): string =>
  name
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

/** The short suffix for a slug that's taken: the QID's number in base 36 (Q140 -> "3w"). */
export const idSuffix = (qid: string): string => Number(qid.slice(1)).toString(36);

/**
 * Ids for every candidate, in the order given (most popular first, so the
 * better-known taxon gets the plain slug). Old ids and a previous build's ids
 * are kept; `reserved` (every old id, matched or not) is never handed out again.
 */
export function assignIds(
  candidates: readonly IdCandidate[],
  kept: ReadonlyMap<string, string>,
  previous: ReadonlyMap<string, string>,
  reserved: ReadonlySet<string>,
): Map<string, string> {
  const out = new Map<string, string>();
  const taken = new Set(reserved);
  for (const [qid, id] of kept) {
    out.set(qid, id);
    taken.add(id);
  }
  for (const c of candidates) {
    const id = previous.get(c.qid);
    if (out.has(c.qid) || id === undefined || taken.has(id)) continue;
    out.set(c.qid, id);
    taken.add(id);
  }
  for (const c of candidates) {
    if (out.has(c.qid)) continue;
    const base = slug(c.display) || slug(c.scientific ?? '') || c.qid.toLowerCase();
    let id = taken.has(base) ? `${base}-${idSuffix(c.qid)}` : base;
    while (taken.has(id)) id = `${id}-${idSuffix(c.qid)}`;
    out.set(c.qid, id);
    taken.add(id);
  }
  return out;
}
