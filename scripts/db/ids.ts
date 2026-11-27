// Stable ids for database records (matching old ids: oldIdMatch.ts). Saves, puzzles and the Journal refer to
// animals by id, so an id never changes: animals.json's ids are matched onto
// taxa and kept, a previous build's ids are reused, and only a taxon seen for
// the first time gets a new one. Pure.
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
  readonly how: ReadonlyMap<string, 'previous' | 'qid' | 'scientific' | 'name'>;
  /** Old animals with no taxon: they stay curated-only records. */
  readonly unmatched: readonly {
    readonly old: OldAnimal;
    readonly candidates: readonly string[];
  }[];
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
 * better-known taxon gets the plain slug). Matched old ids are kept, then a
 * previous build's ids; a new id is never one that ever existed: every old id
 * and every previous-build id stays reserved, even when its taxon is gone (a
 * merge in Wikidata), because saves and puzzles may hold it. An old id is only
 * ever given by matching, never by reuse (a previous build may have got it wrong).
 */
export function assignIds(
  candidates: readonly IdCandidate[],
  kept: ReadonlyMap<string, string>,
  previous: ReadonlyMap<string, string>,
  oldIds: ReadonlySet<string>,
): Map<string, string> {
  const out = new Map<string, string>(kept);
  const given = new Set(kept.values());
  for (const c of candidates) {
    const id = previous.get(c.qid);
    if (out.has(c.qid) || id === undefined || oldIds.has(id) || given.has(id)) continue;
    out.set(c.qid, id);
    given.add(id);
  }
  const taken = new Set([...oldIds, ...previous.values(), ...given]);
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
