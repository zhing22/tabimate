// Today's animals.json entries as the id step needs them: each with the
// scientific name of its Wikipedia article's Wikidata item, so its id can be
// matched onto a taxon by scientific name before falling back to its name.
import { DB_FETCH } from '../../src/config/db.ts';
import type { Fetcher } from '../lib/fetcher.ts';
import { resolveTitles } from '../lib/wikidata.ts';
import type { OldAnimal } from './ids.ts';
import { scientificNamesQuery } from './queries.ts';
import { qidOf, text, type SparqlClient } from './wikidata.ts';

export interface AnimalsJsonEntry {
  readonly id: string;
  readonly display: string;
  readonly kind: 'species' | 'group';
  readonly wiki?: string;
}

const WIKI_PREFIX = 'https://en.wikipedia.org/wiki/';

/** "https://en.wikipedia.org/wiki/Snow_leopard" -> "Snow leopard". */
export const wikiTitle = (url: string | undefined): string | null =>
  url?.startsWith(WIKI_PREFIX)
    ? decodeURIComponent(url.slice(WIKI_PREFIX.length)).replace(/_/g, ' ')
    : null;

const chunk = <T>(items: readonly T[], size: number): T[][] =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, i) =>
    items.slice(i * size, i * size + size),
  );

export async function loadOldAnimals(
  animals: readonly AnimalsJsonEntry[],
  fetcher: Fetcher,
  client: SparqlClient,
): Promise<OldAnimal[]> {
  const titles = animals.map((a) => wikiTitle(a.wiki)).filter((t) => t !== null);
  const resolved = await resolveTitles(fetcher, titles);
  const qids = [...new Set([...resolved.values()].flatMap((t) => (t.qid ? [t.qid] : [])))];
  const scientific = new Map<string, string>();
  for (const batch of chunk(qids, DB_FETCH.lookupBatch)) {
    for (const b of await client.select(scientificNamesQuery(batch))) {
      const qid = qidOf(text(b, 'item') ?? '');
      const name = text(b, 'name');
      if (name !== null && !scientific.has(qid)) scientific.set(qid, name);
    }
  }
  return animals.map((a) => {
    const title = wikiTitle(a.wiki);
    const qid = title === null ? null : (resolved.get(title)?.qid ?? null);
    return {
      id: a.id,
      display: a.display,
      kind: a.kind,
      qid,
      scientific: qid === null ? null : (scientific.get(qid) ?? null),
    };
  });
}
