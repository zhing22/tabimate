// npm run db:build [-- --pageviews]
//
// Builds the offline animal database in db/ from Wikidata (v3 Step 4):
//   db/taxa.jsonl.gz  generated records, one per line; never edit by hand
//   db/curated.json   hand-written fields, which always win (seeded from animals.json once)
//   db/ambiguous.json names shared by 2+ species; set "use" to let one species keep it
//   db/report.md      counts, unmatched old ids, what needs a person
// Every response is cached in db/cache/, so a rerun is offline and quick.
// --pageviews adds 12 months of English Wikipedia pageviews for the
// PAGEVIEWS.top taxa by sitelinks. Set TABIMATE_CONTACT for the User-Agent.
import { writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { format } from 'prettier';
import { DB_PATHS, DB_ROOTS, PAGEVIEWS } from '../../src/config/db.ts';
import { createFetcher } from '../lib/fetcher.ts';
import { readJson, writeJson } from '../lib/jsonFile.ts';
import { assemble, type AmbiguousFile, type Assembled } from './assemble.ts';
import { fetchTaxa, type FetchedTaxa } from './fetchTaxa.ts';
import { readJsonOr, readTaxa, writeTaxa } from './files.ts';
import { curatedDrift, seedCurated, type Curated } from './merge.ts';
import { loadOldAnimals, type AnimalsJsonEntry } from './oldAnimals.ts';
import { fetchPageviews } from './popularity.ts';
import { renderReport } from './report.ts';
import { createSparqlClient, type SparqlClient } from './wikidata.ts';

const { values } = parseArgs({ options: { pageviews: { type: 'boolean', default: false } } });

/** English Wikipedia titles of the PAGEVIEWS.top taxa by sitelinks. */
const topTitles = (fetched: FetchedTaxa): string[] =>
  [...fetched.rows.values()]
    .filter((r) => r.enwiki !== null)
    .sort((a, b) => b.sitelinks - a.sitelinks)
    .slice(0, PAGEVIEWS.top)
    .map((r) => r.enwiki!);

const pageviewsFor = async (fetched: FetchedTaxa): Promise<Map<string, number>> =>
  values.pageviews
    ? fetchPageviews(
        createFetcher({ cacheDir: DB_PATHS.cache, intervalMs: 0 }),
        topTitles(fetched),
        new Date(),
      )
    : new Map();

/** Everything fetched and assembled into records, before anything is written. */
async function build(client: SparqlClient, animals: readonly AnimalsJsonEntry[]) {
  const fetched = await fetchTaxa(client, DB_ROOTS);
  console.log(`${fetched.rows.size} taxa fetched (${client.requests()} SPARQL requests).`);
  const built = assemble({
    fetched,
    pageviews: await pageviewsFor(fetched),
    olds: await loadOldAnimals(animals, createFetcher({ cacheDir: DB_PATHS.cache }), client),
    previousIds: new Map(readTaxa(DB_PATHS.taxa).map((r) => [r.qid, r.id])),
    previousAmbiguous: readJsonOr<AmbiguousFile>(DB_PATHS.ambiguous, {}),
    pinned: pinnedIds(readJsonOr<Curated>(DB_PATHS.curated, {})),
  });
  return { fetched, built };
}

/** Ids a person pinned in curated.json: an entry with a qid keeps that taxon's id. */
function pinnedIds(curated: Curated): Map<string, string> {
  const out = new Map<string, string>();
  for (const [id, entry] of Object.entries(curated)) {
    if (typeof entry['qid'] === 'string') out.set(entry['qid'], id);
  }
  return out;
}

/** db/: the taxa, ambiguous names, curated.json (only appended to) and the report. */
async function write(fetched: FetchedTaxa, built: Assembled, animals: readonly AnimalsJsonEntry[]) {
  const bytes = writeTaxa(DB_PATHS.taxa, built.records);
  await writeJson(DB_PATHS.ambiguous, built.ambiguous);
  const games = animals as unknown as readonly (Record<string, unknown> & { id: string })[];
  const seeded = seedCurated(games, readJsonOr<Curated | null>(DB_PATHS.curated, null));
  if (seeded.added.length > 0) await writeJson(DB_PATHS.curated, seeded.curated);
  const fixed = (id: string) => typeof seeded.curated[id]?.['display'] === 'string';
  const report = renderReport({
    ...built,
    nameFlags: built.nameFlags.filter((f) => !fixed(f.id)),
    drift: curatedDrift(games, seeded.curated),
    skipped: fetched.skipped,
    generated: new Date().toISOString().slice(0, 10),
    pageviews: values.pageviews ?? false,
  });
  writeFileSync(DB_PATHS.report, await format(report, { parser: 'markdown' }));
  console.log(
    `Wrote ${DB_PATHS.taxa}: ${built.records.length} records, ${(bytes / 1024).toFixed(0)} KB.`,
  );
  console.log(
    `curated.json: ${seeded.added.length} entries added. Unmatched old ids: ${built.oldMatch.unmatched.length}.`,
  );
  console.log(`See ${DB_PATHS.report}.`);
}

const animals = readJson<AnimalsJsonEntry[]>(DB_PATHS.animals);
const { fetched, built } = await build(createSparqlClient({ cacheDir: DB_PATHS.cache }), animals);
await write(fetched, built, animals);
// Then the Animal atlas's catalogue (npm run art:catalogue), so it shows the new database.
await import('../art/catalogue.ts');
