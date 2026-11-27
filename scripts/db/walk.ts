// Walking the taxon tree with plain child queries (no transitive path), a
// level at a time: what fetchTaxa.ts falls back on for a subtree too big for
// one query, and the root-to-orders walk; titledSpecies.ts reuses childRows.
import { DB_FETCH, RANKS } from '../../src/config/db.ts';
import { childRowsQuery, itemsQuery, readTaxonRow, type TaxonRow } from './queries.ts';
import { QueryTimeout, type SparqlClient } from './wikidata.ts';

export const chunk = <T>(items: readonly T[], size: number): T[][] =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, i) =>
    items.slice(i * size, i * size + size),
  );

export type Log = (line: string) => void;

export interface Walk {
  readonly client: SparqlClient;
  readonly rows: Map<string, TaxonRow>;
  readonly skipped: string[];
}

export const keep = (walk: Walk, rows: readonly TaxonRow[]) => {
  for (const row of rows) if (row.qid && !walk.rows.has(row.qid)) walk.rows.set(row.qid, row);
};

/**
 * Rows for some parents (their children, by default), halving a batch that
 * times out; a lone parent that still does is skipped.
 */
export async function childRows(
  walk: Walk,
  parents: readonly string[],
  query: (parents: readonly string[]) => string = childRowsQuery,
): Promise<TaxonRow[]> {
  try {
    return (await walk.client.select(query(parents))).map(readTaxonRow);
  } catch (error) {
    if (!(error instanceof QueryTimeout)) throw error;
  }
  if (parents.length === 1) {
    walk.skipped.push(...parents);
    return [];
  }
  const half = Math.ceil(parents.length / 2);
  return [
    ...(await childRows(walk, parents.slice(0, half), query)),
    ...(await childRows(walk, parents.slice(half), query)),
  ];
}

/**
 * A subtree too big for one query, a level at a time: the children of
 * DB_FETCH.levelBatch taxa per query, then theirs. Species are never expanded
 * (below them is only subspecies), so the walk costs one query per batch of higher taxa.
 */
export async function walkDown(
  walk: Walk,
  root: string,
  /** Taxa never expanded: below a root, the orders (fetched on their own). */
  stopAt: ReadonlySet<string> = new Set(),
): Promise<void> {
  keep(walk, (await walk.client.select(itemsQuery([root]))).map(readTaxonRow));
  const seen = new Set([root]);
  let level = [root];
  for (let depth = 0; level.length > 0 && depth < DB_FETCH.maxLevels; depth++) {
    const next: string[] = [];
    for (const batch of chunk(level, DB_FETCH.levelBatch)) {
      const rows = await childRows(walk, batch);
      keep(walk, rows);
      for (const row of rows) {
        if (seen.has(row.qid) || row.rank === RANKS.species || stopAt.has(row.qid)) continue;
        seen.add(row.qid);
        next.push(row.qid);
      }
    }
    level = next.sort();
  }
}
