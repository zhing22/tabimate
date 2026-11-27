// The database's tree, from Wikidata's parent links (P171). Kept taxa are
// species and named groups; everything else (unnamed genera, tribes, clades)
// is only walked through. Pure.

export interface TreeInput {
  /** Parent links (P171) of every fetched taxon, kept or not. */
  readonly parents: ReadonlyMap<string, readonly string[]>;
  /** Kept groups (named higher taxa). */
  readonly groups: ReadonlySet<string>;
  /** Kept species. */
  readonly species: ReadonlySet<string>;
  /** The root taxa (config/db.ts DB_ROOTS), named or not. */
  readonly roots: ReadonlySet<string>;
  /** Negative when a is more popular than b. */
  readonly compare: (a: string, b: string) => number;
}

export interface Tree {
  /** Every kept taxon's nearest kept-group ancestor, or null at the top. */
  readonly parentOf: ReadonlyMap<string, string | null>;
  /** Each group's most popular species anywhere below it (none when it has no species). */
  readonly representativeOf: ReadonlyMap<string, string>;
  /** The root each kept taxon is under. */
  readonly rootOf: ReadonlyMap<string, string | null>;
}

/**
 * Breadth first up the parent links: the first ancestor, level by level,
 * that `found` accepts. Within a level, QIDs go in sorted order, so a taxon
 * with two parents always gets the same answer. Loops in the data are cut.
 */
export function nearestAncestor(
  qid: string,
  parents: ReadonlyMap<string, readonly string[]>,
  found: (qid: string) => boolean,
): string | null {
  const seen = new Set([qid]);
  let level = [...(parents.get(qid) ?? [])].sort();
  while (level.length > 0) {
    const hit = level.find((q) => !seen.has(q) && found(q));
    if (hit !== undefined) return hit;
    for (const q of level) seen.add(q);
    level = [...new Set(level.flatMap((q) => parents.get(q) ?? []))]
      .filter((q) => !seen.has(q))
      .sort();
  }
  return null;
}

/** Each group's most popular species below it: every species offers itself to each ancestor. */
function representatives(
  species: ReadonlySet<string>,
  parentOf: ReadonlyMap<string, string | null>,
  compare: (a: string, b: string) => number,
): Map<string, string> {
  const best = new Map<string, string>();
  for (const s of species) {
    const seen = new Set<string>();
    for (let g = parentOf.get(s) ?? null; g !== null && !seen.has(g); g = parentOf.get(g) ?? null) {
      seen.add(g);
      const current = best.get(g);
      if (current === undefined || compare(s, current) < 0) best.set(g, s);
    }
  }
  return best;
}

/** A species' parent is its nearest kept-group ancestor; groups nest the same way. */
export function buildTree(input: TreeInput): Tree {
  const { parents, groups, species, roots } = input;
  const parentOf = new Map<string, string | null>();
  const rootOf = new Map<string, string | null>();
  for (const qid of [...groups, ...species]) {
    parentOf.set(
      qid,
      nearestAncestor(qid, parents, (q) => groups.has(q)),
    );
    rootOf.set(qid, roots.has(qid) ? qid : nearestAncestor(qid, parents, (q) => roots.has(q)));
  }
  return { parentOf, rootOf, representativeOf: representatives(species, parentOf, input.compare) };
}
