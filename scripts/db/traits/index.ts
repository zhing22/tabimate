// npm run db:traits (v3 Step 5): every database record's traits, by
// inheritance (core/traitResolve.ts): curated.json, then source data (Wikidata
// IUCN and ranges, EltonTraits, drafted colours), then db/trait-rules.json up
// the taxon tree. Writes db/traits.jsonl.gz (id, traits, origin per trait) and
// db/trait-report.md (coverage). Reads db/ as npm run db:build left it; the
// taxon tree and Wikidata ranges come from the query cache (offline after the
// first run). EltonTraits is optional: without db/sources/EltonTraits, no diets.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { format } from 'prettier';
import { DB_PATHS, DB_ROOTS } from '../../../src/config/db.ts';
import { DB_TRAITS } from '../../../src/config/dbTraits.ts';
import { createFetcher } from '../../lib/fetcher.ts';
import type { AnimalTraits } from '../../../src/core/types.ts';
import { fetchTaxa } from '../fetchTaxa.ts';
import { readJsonOr, readTaxa } from '../files.ts';
import type { Curated } from '../merge.ts';
import { createSparqlClient } from '../wikidata.ts';
import { colourTraits, type ColourBatch } from './colourBatches.ts';
import { fetchContinents } from './continents.ts';
import type { DbRecord } from '../types.ts';
import { fetchGbifContinents, fetchGbifKeys, gbifTargets } from './gbif.ts';
import { renderCoverage } from './coverage.ts';
import { eltonTraits, parseElton } from './elton.ts';
import { bandLabels, resolveAll } from './resolveAll.ts';
import { loadRules } from './rules.ts';
import type { SourceData } from './sources.ts';

function readElton(): Map<string, AnimalTraits> {
  const files = [DB_PATHS.elton.mammals, DB_PATHS.elton.birds].filter((f) => existsSync(f));
  if (files.length === 0) console.warn('No EltonTraits in db/sources/: no diets from it.');
  return eltonTraits(files.flatMap((f) => parseElton(readFileSync(f, 'utf8'))));
}

function readColours(): Map<string, AnimalTraits> {
  const out = new Map<string, AnimalTraits>();
  if (!existsSync(DB_PATHS.colourBatches)) return out;
  for (const file of readdirSync(DB_PATHS.colourBatches).filter((f) => f.endsWith('.json'))) {
    const batch = JSON.parse(
      readFileSync(join(DB_PATHS.colourBatches, file), 'utf8'),
    ) as ColourBatch;
    for (const entry of batch.species) {
      const traits = colourTraits(entry);
      if (traits) out.set(entry.id, traits);
    }
  }
  return out;
}

const curatedTraits = (curated: Curated): Map<string, AnimalTraits> =>
  new Map(
    Object.entries(curated).flatMap(([id, e]) =>
      e['traits'] ? [[id, e['traits'] as AnimalTraits]] : [],
    ),
  );

/** GBIF continents for the most popular species with a GBIF key (gbif.ts; cached after the first run). */
async function gbifContinents(species: readonly DbRecord[]) {
  const keys = await fetchGbifKeys(
    client,
    species.map((r) => r.qid),
  );
  const fetcher = createFetcher({
    cacheDir: DB_PATHS.cache,
    intervalMs: DB_TRAITS.gbif.intervalMs,
    retries: DB_TRAITS.gbif.retries,
    retryMs: DB_TRAITS.gbif.retryMs,
  });
  return fetchGbifContinents(fetcher, gbifTargets(species, keys), console.log);
}

const client = createSparqlClient({ cacheDir: DB_PATHS.cache });
const fetched = await fetchTaxa(client, DB_ROOTS, () => {});
const records = readTaxa(DB_PATHS.taxa);
const species = records.filter((r) => r.kind === 'species').map((r) => r.qid);
const sources: SourceData = {
  elton: readElton(),
  ranges: await fetchContinents(client, species, console.log),
  gbif: await gbifContinents(records.filter((r) => r.kind === 'species')),
  colours: readColours(),
};
const { lines, rows, unusedRules } = resolveAll({
  records,
  parents: new Map([...fetched.rows.values()].map((r) => [r.qid, r.parents])),
  rules: new Map(loadRules(DB_PATHS.traitRules).map((r) => [r.qid, r.traits])),
  curated: curatedTraits(readJsonOr<Curated>(DB_PATHS.curated, {})),
  sources,
});
writeFileSync(
  DB_PATHS.traits,
  gzipSync(lines.map((l) => JSON.stringify(l)).join('\n') + '\n', { level: 9 }),
);
const report = renderCoverage(rows, bandLabels(), {
  generated: new Date().toISOString().slice(0, 10),
  unusedRules,
});
writeFileSync(DB_PATHS.traitReport, await format(report, { parser: 'markdown' }));
console.log(`Wrote ${DB_PATHS.traits} (${lines.length} animals) and ${DB_PATHS.traitReport}.`);
