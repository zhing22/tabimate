// Walking the fetched parent links (P171) upwards. Pure. A taxon can have
// several parents, and Wikidata has the odd loop, so every walk keeps a seen set.

export type Parents = ReadonlyMap<string, readonly string[]>;

/** Every ancestor of `qid` (not itself). */
export function ancestors(qid: string, parents: Parents): Set<string> {
  const seen = new Set<string>();
  const queue = [...(parents.get(qid) ?? [])];
  while (queue.length > 0) {
    const next = queue.pop()!;
    if (seen.has(next)) continue;
    seen.add(next);
    queue.push(...(parents.get(next) ?? []));
  }
  return seen;
}

/** Whether `group` is an ancestor of `qid`. */
export const contains = (group: string, qid: string, parents: Parents): boolean =>
  ancestors(qid, parents).has(group);

/** How many of `species` each of `groups` holds. */
export function speciesCounts(
  species: Iterable<string>,
  groups: ReadonlySet<string>,
  parents: Parents,
): Map<string, number> {
  const counts = new Map<string, number>();
  for (const qid of species)
    for (const up of ancestors(qid, parents))
      if (groups.has(up)) counts.set(up, (counts.get(up) ?? 0) + 1);
  return counts;
}

/**
 * Every ancestor of `qid`, nearest first: its parents, then theirs (breadth
 * first, lower QID first on a level), for inheritance where the nearest wins.
 */
export function ancestorsNearestFirst(qid: string, parents: Parents): string[] {
  const out: string[] = [];
  const seen = new Set([qid]);
  let level = [qid];
  while (level.length > 0) {
    const next = level
      .flatMap((q) => parents.get(q) ?? [])
      .filter((q) => !seen.has(q))
      .sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)));
    for (const q of next) seen.add(q);
    const unique = [...new Set(next)];
    out.push(...unique);
    level = unique;
  }
  return out;
}

/** The `exclude` taxa and everything below them among `rows` (walking the parent links down). */
export function excludedTaxa(
  rows: readonly { readonly qid: string }[],
  parents: Parents,
  exclude: readonly string[],
): Set<string> {
  const children = new Map<string, string[]>();
  for (const { qid } of rows)
    for (const p of parents.get(qid) ?? []) children.set(p, [...(children.get(p) ?? []), qid]);
  const out = new Set<string>();
  const queue = [...exclude];
  while (queue.length > 0) {
    const next = queue.pop()!;
    if (out.has(next)) continue;
    out.add(next);
    queue.push(...(children.get(next) ?? []));
  }
  return out;
}
