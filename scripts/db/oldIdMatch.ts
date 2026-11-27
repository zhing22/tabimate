// animals.json ids onto taxa (ids.ts types). Pure. Each pass only sees the
// old ids the passes before it left, and a taxon keeps one old id:
//  1. the taxon the previous build gave it, if still kept (so a later, better
//     name match never moves an id);
//  2. its Wikipedia article's own item;
//  3. that item's scientific name;
//  4. its display name against every common name.
// Never across kinds: an old species only keeps a species, a group a group; a
// match of the other kind goes on the unmatched list for a person.
import type { IdCandidate, OldAnimal, OldMatch } from './ids.ts';
import { nameKey } from './names.ts';

type How = 'previous' | 'qid' | 'scientific' | 'name';

interface State {
  readonly byQid: Map<string, string>;
  readonly how: Map<string, How>;
}

const index = (items: readonly IdCandidate[], keys: (c: IdCandidate) => readonly string[]) => {
  const out = new Map<string, IdCandidate[]>();
  for (const c of items) {
    for (const key of new Set(keys(c))) out.set(key, [...(out.get(key) ?? []), c]);
  }
  return out;
};

const usable = (state: State, c: IdCandidate | undefined, old: OldAnimal): c is IdCandidate =>
  c !== undefined && !state.byQid.has(c.qid) && c.kind === old.kind;

/** One of `list` for `old`: the only usable one, else the one whose display is exactly its name. */
function pick(state: State, list: readonly IdCandidate[], old: OldAnimal) {
  const pool = list.filter((c) => usable(state, c, old));
  if (pool.length === 1) return pool[0];
  const exact = pool.filter((c) => nameKey(c.display) === nameKey(old.display));
  return exact.length === 1 ? exact[0] : undefined;
}

/** Runs one pass over `olds`: those `find` places are kept, the rest returned. */
function pass(
  state: State,
  olds: readonly OldAnimal[],
  how: How,
  find: (old: OldAnimal) => IdCandidate | undefined,
): OldAnimal[] {
  const rest: OldAnimal[] = [];
  for (const old of olds) {
    const hit = find(old);
    if (hit) {
      state.byQid.set(hit.qid, old.id);
      state.how.set(old.id, how);
    } else rest.push(old);
  }
  return rest;
}

export function matchOldIds(
  olds: readonly OldAnimal[],
  taxa: readonly IdCandidate[],
  /** The previous build's ids by QID. */
  previous: ReadonlyMap<string, string> = new Map(),
): OldMatch {
  const state: State = { byQid: new Map(), how: new Map() };
  const byQid = new Map(taxa.map((c) => [c.qid, c]));
  const qidOfId = new Map([...previous].map(([qid, id]) => [id, qid]));
  const bySci = index(taxa, (c) => (c.scientific === null ? [] : [nameKey(c.scientific)]));
  const byName = index(taxa, (c) => c.names.map(nameKey));
  const at = (qid: string | null | undefined) => (qid ? byQid.get(qid) : undefined);
  let left = pass(state, olds, 'previous', (old) => {
    const c = at(qidOfId.get(old.id));
    return usable(state, c, old) ? c : undefined;
  });
  left = pass(state, left, 'qid', (old) => {
    const c = at(old.qid);
    return usable(state, c, old) ? c : undefined;
  });
  left = pass(state, left, 'scientific', (old) =>
    old.scientific === null
      ? undefined
      : pick(state, bySci.get(nameKey(old.scientific)) ?? [], old),
  );
  left = pass(state, left, 'name', (old) =>
    pick(state, byName.get(nameKey(old.display)) ?? [], old),
  );
  const unmatched = left.map((old) => ({
    old,
    candidates: (byName.get(nameKey(old.display)) ?? [])
      .filter((c) => !state.byQid.has(c.qid))
      .map((c) => c.qid),
  }));
  return { byQid: state.byQid, how: state.how, unmatched };
}
