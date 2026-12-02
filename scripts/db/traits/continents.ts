// Source: continents from Wikidata, where a species has them: 'endemic to'
// (P183) and 'taxon range' (P9714), each place mapped to its continent (P30),
// or a continent itself. Cached like every SPARQL answer (db/cache), so only
// the first run asks the network.
import { DB_TRAITS } from '../../../src/config/dbTraits.ts';
import type { Continent } from '../../../src/config/traits.ts';
import { chunk, type Log } from '../walk.ts';
import { qidOf, text, valuesOf, type SparqlClient } from '../wikidata.ts';

/** Each range place and its continents (P30); a place may itself be a continent. */
export const rangeQuery = (qids: readonly string[]): string => `SELECT ?taxon ?place ?c WHERE {
  ${valuesOf('taxon', qids)}
  ?taxon wdt:P183|wdt:P9714 ?place .
  OPTIONAL { ?place wdt:P30 ?c }
}`;

/** Continent item QIDs -> our continents, each once, in CONTINENTS order of first sight. */
export const toContinents = (items: readonly string[]): Continent[] => [
  ...new Set(
    items.flatMap((q) => {
      const c = (DB_TRAITS.continents as Readonly<Record<string, Continent>>)[q];
      return c ? [c] : [];
    }),
  ),
];

/** Each species' continents, for those Wikidata gives a range. */
export async function fetchContinents(
  client: SparqlClient,
  qids: readonly string[],
  log: Log,
): Promise<Map<string, Continent[]>> {
  const out = new Map<string, Continent[]>();
  const batches = chunk([...qids].sort(), DB_TRAITS.rangeBatch);
  for (const [i, batch] of batches.entries()) {
    const items = new Map<string, string[]>();
    for (const b of await client.select(rangeQuery(batch))) {
      const taxon = qidOf(text(b, 'taxon') ?? '');
      const place = qidOf(text(b, 'place') ?? '');
      const c = text(b, 'c');
      items.set(taxon, [...(items.get(taxon) ?? []), place, ...(c ? [qidOf(c)] : [])]);
    }
    for (const [taxon, found] of items) {
      const continents = toContinents(found);
      if (continents.length > 0) out.set(taxon, continents);
    }
    if ((i + 1) % 50 === 0 || i === batches.length - 1) {
      log(`  ranges: ${i + 1}/${batches.length} queries, ${out.size} species with a continent`);
    }
  }
  return out;
}
