// Source: continents from GBIF occurrence records (gbif.org), counted per
// continent for each species, wild records only (DB_TRAITS.gbif). A species'
// GBIF taxon key comes from Wikidata (P846). Every answer is cached in
// db/cache, so only the first run asks GBIF (about 5 requests a second).
import { DB_TRAITS } from '../../../src/config/db.ts';
import type { Continent } from '../../../src/config/traits.ts';
import type { Fetcher } from '../../lib/fetcher.ts';
import { chunk, type Log } from '../walk.ts';
import { qidOf, text, valuesOf, type SparqlClient } from '../wikidata.ts';

const GBIF = DB_TRAITS.gbif;

export const gbifKeysQuery = (qids: readonly string[]): string => `SELECT ?taxon ?key WHERE {
  ${valuesOf('taxon', qids)}
  ?taxon wdt:P846 ?key .
}`;

/** Each species' GBIF taxon key, where Wikidata has one. */
export async function fetchGbifKeys(
  client: SparqlClient,
  qids: readonly string[],
): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  for (const batch of chunk([...qids].sort(), GBIF.keyBatch)) {
    for (const b of await client.select(gbifKeysQuery(batch))) {
      const key = text(b, 'key');
      if (key) out.set(qidOf(text(b, 'taxon') ?? ''), key);
    }
  }
  return out;
}

/** The occurrence search for one taxon's records of these kinds, counted by continent. */
export function facetUrl(key: string, bases: readonly string[]): string {
  const params = new URLSearchParams({
    taxon_key: key,
    facet: 'continent',
    limit: '0',
    ...GBIF.quality,
  });
  for (const basis of bases) params.append('basis_of_record', basis);
  return `${GBIF.api}?${params.toString()}`;
}

interface FacetResponse {
  facets?: { field?: string; counts?: { name?: string; count?: number }[] }[];
}

/**
 * The continents a species really lives on, from its counts: each with at
 * least minRecords records and either minShare of all its records or
 * minAbsolute records (DB_TRAITS.gbif). Pure.
 */
export function continentsFromCounts(counts: ReadonlyMap<string, number>): Continent[] {
  const total = [...counts.values()].reduce((t, n) => t + n, 0);
  const names = GBIF.continents as Readonly<Record<string, Continent>>;
  return [...counts]
    .filter(
      ([name, n]) =>
        names[name] &&
        n >= GBIF.minRecords &&
        (n >= total * GBIF.minShare || n >= GBIF.minAbsolute),
    )
    .sort((a, b) => b[1] - a[1])
    .map(([name]) => names[name]!);
}

/** Counts per continent from a facet response. */
export function facetCounts(response: unknown): Map<string, number> {
  const facet = (response as FacetResponse | null)?.facets?.find((f) => f.field === 'CONTINENT');
  return new Map((facet?.counts ?? []).flatMap((c) => (c.name ? [[c.name, c.count ?? 0]] : [])));
}

/**
 * One species' counts: field observations, or with museum specimens and samples
 * too when it has fewer than specimensBelow observations.
 */
export async function speciesCounts(fetcher: Fetcher, key: string): Promise<Map<string, number>> {
  const seen = facetCounts(await fetcher.json(facetUrl(key, GBIF.observations)));
  const total = [...seen.values()].reduce((t, n) => t + n, 0);
  if (total >= GBIF.specimensBelow) return seen;
  return facetCounts(await fetcher.json(facetUrl(key, [...GBIF.observations, ...GBIF.specimens])));
}

/** Continents for each species with a GBIF key, asked one at a time, in the order given. */
export async function fetchGbifContinents(
  fetcher: Fetcher,
  keys: readonly (readonly [qid: string, key: string])[],
  log: Log,
): Promise<Map<string, Continent[]>> {
  const out = new Map<string, Continent[]>();
  for (const [i, [qid, key]] of keys.entries()) {
    const continents = continentsFromCounts(await speciesCounts(fetcher, key));
    if (continents.length > 0) out.set(qid, continents);
    if ((i + 1) % 2000 === 0 || i === keys.length - 1) {
      log(`  GBIF: ${i + 1}/${keys.length} species, ${out.size} with a continent`);
    }
  }
  return out;
}
