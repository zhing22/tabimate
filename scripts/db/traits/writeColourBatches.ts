// npm run db:colour-batches: writes db/colour-batches/NNN.json (colourBatches.ts)
// for the top DB_TRAITS.colourTop species by popularity. An existing batch file
// is never touched, so drafted colours are never lost; delete one to remake it.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { DB_PATHS } from '../../../src/config/db.ts';
import { DB_TRAITS } from '../../../src/config/dbTraits.ts';
import { createFetcher, type Fetcher } from '../../lib/fetcher.ts';
import { readTaxa } from '../files.ts';
import { wikiTitle } from '../oldAnimals.ts';
import { comparePopularity } from '../popularity.ts';
import type { DbRecord } from '../types.ts';
import { chunk } from '../walk.ts';
import { BATCH_NOTE, batchFile, type ColourEntry } from './colourBatches.ts';

const API = 'https://en.wikipedia.org/w/api.php';

interface Extracts {
  query?: { pages?: Record<string, { title?: string; extract?: string }> };
}

/** The first sentences of each title's Wikipedia intro, by title. */
async function summaries(
  fetcher: Fetcher,
  titles: readonly string[],
): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  for (const batch of chunk(titles, DB_TRAITS.summariesPerRequest)) {
    const params = new URLSearchParams({
      action: 'query',
      format: 'json',
      prop: 'extracts',
      exintro: '1',
      explaintext: '1',
      exsentences: String(DB_TRAITS.summarySentences),
      exlimit: String(DB_TRAITS.summariesPerRequest),
      titles: batch.join('|'),
    });
    const json = (await fetcher.json(`${API}?${params.toString()}`)) as Extracts | null;
    for (const page of Object.values(json?.query?.pages ?? {})) {
      if (page.title && page.extract) out.set(page.title, page.extract.trim());
    }
  }
  return out;
}

const entry = (r: DbRecord, summary: string | null): ColourEntry => ({
  id: r.id,
  qid: r.qid,
  name: r.display,
  class: r.class ?? r.root,
  summary,
  colours: null,
  pattern: null,
  blueSource: null,
  source: null,
  reviewed: false,
});

const top = readTaxa(DB_PATHS.taxa)
  .filter((r) => r.kind === 'species')
  .sort((a, b) =>
    comparePopularity(
      { qid: a.qid, sitelinks: a.sitelinks, ...(a.pageviews ? { pageviews: a.pageviews } : {}) },
      { qid: b.qid, sitelinks: b.sitelinks, ...(b.pageviews ? { pageviews: b.pageviews } : {}) },
    ),
  )
  .slice(0, DB_TRAITS.colourTop);
mkdirSync(DB_PATHS.colourBatches, { recursive: true });
const fetcher = createFetcher({ cacheDir: DB_PATHS.cache });
for (const [i, batch] of chunk(top, DB_TRAITS.colourBatchSize).entries()) {
  const file = join(DB_PATHS.colourBatches, batchFile(i + 1));
  if (existsSync(file)) continue;
  const titleOf = (r: DbRecord) => wikiTitle(r.wiki);
  const texts = await summaries(
    fetcher,
    batch.flatMap((r) => titleOf(r) ?? []),
  );
  const species = batch.map((r) => entry(r, texts.get(titleOf(r) ?? '') ?? null));
  writeFileSync(file, `${JSON.stringify({ batch: i + 1, note: BATCH_NOTE, species }, null, 2)}\n`);
  console.log(
    `${file}: ${species.filter((s) => s.summary).length}/${species.length} with a summary`,
  );
}
