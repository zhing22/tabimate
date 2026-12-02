// Source: continents from GBIF occurrence records (gbif.org), counted per
// continent for each species, wild records only (DB_TRAITS.gbif). A species'
// GBIF taxon key comes from Wikidata (P846). Every answer is cached in
// db/cache, so only the first run asks GBIF (about 5 requests a second).
import { DB_TRAITS } from '../../../src/config/dbTraits.ts';
import type { Continent } from '../../../src/config/traits.ts';
import type { Fetcher } from '../../lib/fetcher.ts';
import { comparePopularity, type Popularity } from '../popularity.ts';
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

/** The species to ask GBIF about: the topSpecies most popular with a key, most popular first. */
export function gbifTargets(
  species: readonly Popularity[],
  keys: ReadonlyMap<string, string>,
  top: number = GBIF.topSpecies,
): [qid: string, key: string][] {
  return [...species]
    .sort(comparePopularity)
    .flatMap((r) => {
      const key = keys.get(r.qid);
      return key ? [[r.qid, key] as [string, string]] : [];
    })
    .slice(0, top);
}

/** Continents for each species given, GBIF.parallel requests at a time. */
export async function fetchGbifContinents(
  fetcher: Fetcher,
  targets: readonly (readonly [qid: string, key: string])[],
  log: Log,
): Promise<Map<string, Continent[]>> {
  const found = new Map<string, Continent[]>();
  let next = 0;
  let done = 0;
  const worker = async () => {
    while (next < targets.length) {
      const [qid, key] = targets[next++]!;
      const continents = continentsFromCounts(await speciesCounts(fetcher, key));
      if (continents.length > 0) found.set(qid, continents);
      if (++done % 2000 === 0 || done === targets.length) {
        log(`  GBIF: ${done}/${targets.length} species, ${found.size} with a continent`);
      }
    }
  };
  await Promise.all(Array.from({ length: GBIF.parallel }, worker));
  // In the order given, whichever answer came back first.
  return new Map(targets.flatMap(([qid]) => (found.has(qid) ? [[qid, found.get(qid)!]] : [])));
}
