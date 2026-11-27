// The second fetch pass: species the subtree and level queries leave out
// because their only English name is their Wikipedia article's title (no
// P1843, the label is the scientific name: Rangifer tarandus is "Reindeer").
// It asks under every genus and subgenus already fetched, DB_FETCH.titleBatch
// at a time, with a plain child query (no transitive path), so it stays cheap.
import { DB_FETCH, SPECIES_PARENT_RANKS } from '../../src/config/db.ts';
import { childRows, chunk, keep, type Log, type Walk } from './fetchTaxa.ts';
import { titledSpeciesQuery } from './queries.ts';

/** Adds the titled species under the walk's genera and subgenera; returns how many were new. */
export async function fetchTitledSpecies(walk: Walk, log: Log): Promise<number> {
  const parents = [...walk.rows.values()]
    .filter((row) => row.rank !== null && SPECIES_PARENT_RANKS.includes(row.rank))
    .map((row) => row.qid)
    .sort();
  const before = walk.rows.size;
  const batches = chunk(parents, DB_FETCH.titleBatch);
  log(
    `Species named by their Wikipedia title: ${parents.length} parents, ${batches.length} queries...`,
  );
  for (const [i, batch] of batches.entries()) {
    keep(walk, await childRows(walk, batch, titledSpeciesQuery));
    if ((i + 1) % 25 === 0 || i === batches.length - 1) {
      log(`  ${i + 1}/${batches.length}, ${walk.rows.size - before} species added`);
    }
  }
  return walk.rows.size - before;
}
