// Fetches every taxon the database needs, in chunks the query service can
// answer: the orders under each root first, then each order's subtree in one
// query. A subtree too big for that (Lepidoptera, Passeriformes...) times out
// once (cached, so a rerun skips it) and is then walked down a level at a
// time with plain child queries, which never need the transitive path.
import { DB_FETCH, RANKS, type DbRoot } from '../../src/config/db.ts';
import {
  childRowsQuery,
  itemsQuery,
  ordersQuery,
  readTaxonRow,
  subtreeQuery,
  type TaxonRow,
} from './queries.ts';
import { QueryTimeout, qidOf, text, type SparqlClient } from './wikidata.ts';
import { fetchTitledSpecies } from './titledSpecies.ts';

export interface FetchedTaxa {
  /** Every row by QID, roots included. */
  readonly rows: ReadonlyMap<string, TaxonRow>;
  /** The root each order was found under (the first root in DB_ROOTS that holds it). */
  readonly rootOfOrder: ReadonlyMap<string, string>;
  /** Taxa whose children couldn't be fetched even one at a time (report them). */
  readonly skipped: readonly string[];
}

export const chunk = <T>(items: readonly T[], size: number): T[][] =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, i) =>
    items.slice(i * size, i * size + size),
  );

export type Log = (line: string) => void;

/** The orders under each root; an order under two roots goes to the first. */
export async function listOrders(
  client: SparqlClient,
  roots: readonly DbRoot[],
  log: Log,
): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  for (const root of roots) {
    const rows = await client.select(ordersQuery(root.qid));
    let added = 0;
    for (const b of rows) {
      const order = qidOf(text(b, 'order') ?? '');
      if (order && !out.has(order)) {
        out.set(order, root.qid);
        added++;
      }
    }
    log(`  ${root.name}: ${added} orders`);
  }
  return out;
}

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
async function walkDown(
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

/** An order's subtree in one query, or level by level when that times out. */
export async function fetchSubtree(walk: Walk, root: string): Promise<void> {
  try {
    keep(walk, (await walk.client.select(subtreeQuery([root]))).map(readTaxonRow));
  } catch (error) {
    if (!(error instanceof QueryTimeout)) throw error;
    await walkDown(walk, root);
  }
}

export async function fetchTaxa(
  client: SparqlClient,
  roots: readonly DbRoot[],
  log: Log = console.log,
): Promise<FetchedTaxa> {
  log('Listing orders...');
  const rootOfOrder = await listOrders(client, roots, log);
  const walk: Walk = { client, rows: new Map(), skipped: [] };
  keep(walk, (await client.select(itemsQuery(roots.map((r) => r.qid)))).map(readTaxonRow));
  const orders = [...rootOfOrder.keys()];
  log(`Fetching ${orders.length} orders' taxa...`);
  for (const [i, order] of orders.entries()) {
    await fetchSubtree(walk, order);
    if ((i + 1) % 25 === 0 || i === orders.length - 1) {
      log(
        `  ${i + 1}/${orders.length} orders, ${walk.rows.size} taxa, ${client.requests()} requests`,
      );
    }
  }
  // The taxa between each root and its orders (superorders, subclasses, clades:
  // Selachimorpha is "Shark"), level by level, never into an order again.
  const orderSet = new Set(orders);
  log('Walking from each root down to its orders...');
  for (const root of roots) await walkDown(walk, root.qid, orderSet);
  log(`  ${walk.rows.size} taxa, ${client.requests()} requests`);
  await fetchTitledSpecies(walk, log);
  return { rows: walk.rows, rootOfOrder, skipped: walk.skipped };
}
