// Fetched rows -> the database's records: what is kept, the tree, names,
// popularity and ids. Pure: index.ts does the fetching and the files.
import { DB_ROOTS, RANKS, type DbRoot, type Rank } from '../../src/config/db.ts';
import { ancestors } from './ancestry.ts';
import { buildTree } from './buildTree.ts';
import type { FetchedTaxa } from './fetchTaxa.ts';
import { assignIds, type OldAnimal, type OldMatch } from './ids.ts';
import { matchOldIds } from './oldIdMatch.ts';
import { chooseNames, commonNames, findAmbiguous } from './names.ts';
import { comparePopularity } from './popularity.ts';
import type { TaxonRow } from './queries.ts';
import { candidateOf, toRecord, type Kept } from './records.ts';
import type { DbRecord } from './types.ts';
import { uniqueNames, type Dropped } from './unique.ts';

/** db/ambiguous.json: each shared name, its species, and the one a person allowed (`use`). */
export type AmbiguousFile = Record<
  string,
  {
    readonly taxa: readonly { qid: string; scientific: string | null }[];
    readonly use: string | null;
  }
>;

export interface AssembleInput {
  readonly fetched: FetchedTaxa;
  readonly roots?: readonly DbRoot[];
  /** English Wikipedia title -> 12-month pageviews (empty without --pageviews). */
  readonly pageviews: ReadonlyMap<string, number>;
  readonly olds: readonly OldAnimal[];
  /** The last build's ids by QID, so ids never change. */
  readonly previousIds: ReadonlyMap<string, string>;
  readonly previousAmbiguous: AmbiguousFile;
}

export interface Assembled {
  readonly records: DbRecord[];
  readonly ambiguous: AmbiguousFile;
  readonly oldMatch: OldMatch;
  /** Kept taxa left out so every name is unique (unique.ts), for the report. */
  readonly dropped: readonly Dropped[];
  /** IUCN status items config/db.ts doesn't list, with how many kept taxa have each. */
  readonly unknownStatuses: ReadonlyMap<string, number>;
}

const RANK_OF = new Map<string, Rank>(Object.entries(RANKS).map(([k, v]) => [v, k as Rank]));

/** Its rank: a root, a species, or a group at any rank ('other' outside RANKS). */
const rankOf = (row: TaxonRow, roots: ReadonlySet<string>): Rank =>
  roots.has(row.qid) ? 'root' : row.rank === null ? 'other' : (RANK_OF.get(row.rank) ?? 'other');

/**
 * Parent links as fetched (the taxa between a root and its orders come from
 * fetchTaxa's upward walk). An order whose links never reach a root hangs
 * straight under the root it was listed under.
 */
function parentLinks(fetched: FetchedTaxa, roots: ReadonlySet<string>) {
  const parents = new Map<string, readonly string[]>();
  for (const row of fetched.rows.values())
    parents.set(row.qid, roots.has(row.qid) ? [] : row.parents);
  for (const [order, root] of fetched.rootOfOrder)
    if (!roots.has(order) && ![...ancestors(order, parents)].some((up) => roots.has(up)))
      parents.set(order, [root]);
  return parents;
}

function ambiguityFile(rows: readonly TaxonRow[], previous: AmbiguousFile): AmbiguousFile {
  const byQid = new Map(rows.map((r) => [r.qid, r]));
  const out: AmbiguousFile = {};
  for (const [key, qids] of [...findAmbiguous(rows)].sort(([a], [b]) => a.localeCompare(b))) {
    const kept = previous[key]?.use;
    out[key] = {
      taxa: qids.map((qid) => ({ qid, scientific: byQid.get(qid)?.scientific ?? null })),
      use: kept !== undefined && kept !== null && qids.includes(kept) ? kept : null,
    };
  }
  return out;
}

function keptTaxa(
  input: AssembleInput,
  roots: ReadonlySet<string>,
  ambiguous: AmbiguousFile,
): Kept[] {
  const rules = { ambiguous: new Map(Object.entries(ambiguous).map(([k, v]) => [k, v.use])) };
  const out: Kept[] = [];
  for (const row of input.fetched.rows.values()) {
    const rank = rankOf(row, roots);
    const naming = chooseNames(row, rules);
    if (naming === null) continue;
    const views = row.enwiki === null ? undefined : input.pageviews.get(row.enwiki);
    const popularity = {
      qid: row.qid,
      sitelinks: row.sitelinks,
      ...(views === undefined ? {} : { pageviews: views }),
    };
    out.push({ row, rank, naming, popularity });
  }
  return out.sort((a, b) => comparePopularity(a.popularity, b.popularity));
}

/** Each unlisted IUCN status among the kept taxa, with how many have it. */
function statusCounts(kept: readonly Kept[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const { row } of kept)
    for (const s of row.unknownStatuses) counts.set(s, (counts.get(s) ?? 0) + 1);
  return counts;
}

export function assemble(input: AssembleInput): Assembled {
  const rootList = input.roots ?? DB_ROOTS;
  const roots = new Set(rootList.map((r) => r.qid));
  const rows = [...input.fetched.rows.values()];
  const species = rows.filter((r) => rankOf(r, roots) === 'species' && commonNames(r).length > 0);
  const ambiguous = ambiguityFile(species, input.previousAmbiguous);
  const parents = parentLinks(input.fetched, roots);
  const { kept, dropped } = uniqueNames(keptTaxa(input, roots, ambiguous), parents);
  const popularity = new Map(kept.map((k) => [k.row.qid, k.popularity]));
  const tree = buildTree({
    parents,
    groups: new Set(kept.filter((k) => k.rank !== 'species').map((k) => k.row.qid)),
    species: new Set(kept.filter((k) => k.rank === 'species').map((k) => k.row.qid)),
    roots,
    compare: (a, b) => comparePopularity(popularity.get(a)!, popularity.get(b)!),
  });
  const candidates = kept.map(candidateOf);
  const oldMatch = matchOldIds(input.olds, candidates, input.previousIds);
  const ids = assignIds(
    candidates,
    oldMatch.byQid,
    input.previousIds,
    new Set(input.olds.map((o) => o.id)),
  );
  const records = kept
    .map((k) => toRecord(k, tree, ids, rootList))
    .sort((a, b) => a.id.localeCompare(b.id));
  return { records, ambiguous, oldMatch, dropped, unknownStatuses: statusCounts(kept) };
}
