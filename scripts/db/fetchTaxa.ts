// Fetches every taxon the database needs, in chunks the query service can
// answer: the orders under each root first, then each order's subtree in one
// query. A subtree too big for that (Lepidoptera, Passeriformes...) times out
// once (cached, so a rerun skips it) and is then walked down a level at a
// time with plain child queries, which never need the transitive path.
import type { DbRoot } from '../../src/config/db.ts';
import { itemsQuery, ordersQuery, readTaxonRow, subtreeQuery, type TaxonRow } from './queries.ts';
import { QueryTimeout, qidOf, text, type SparqlClient } from './wikidata.ts';
import { fetchTitledSpecies } from './titledSpecies.ts';
import { keep, walkDown, type Log, type Walk } from './walk.ts';

export interface FetchedTaxa {
  /** Every row by QID, roots included. */
  readonly rows: ReadonlyMap<string, TaxonRow>;
  /** The root each order was found under (the first root in DB_ROOTS that holds it). */
  readonly rootOfOrder: ReadonlyMap<string, string>;
  /** Taxa whose children couldn't be fetched even one at a time (report them). */
  readonly skipped: readonly string[];
}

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
