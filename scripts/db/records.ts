// A kept taxon -> its id candidate and its db/taxa.jsonl.gz record. Pure.
import type { DbRoot, Rank } from '../../src/config/db.ts';
import type { Tree } from './buildTree.ts';
import type { IdCandidate } from './ids.ts';
import { commonNames, keptByLabelOnly, type Naming } from './names.ts';
import type { Popularity } from './popularity.ts';
import type { TaxonRow } from './queries.ts';
import type { DbRecord } from './types.ts';

/** A taxon the build keeps: a species or group with a common name. */
export interface Kept {
  readonly row: TaxonRow;
  readonly rank: Rank;
  readonly naming: Naming;
  readonly popularity: Popularity;
}

const kindOf = (k: Kept) => (k.rank === 'species' ? 'species' : 'group');

export const candidateOf = (k: Kept): IdCandidate => ({
  qid: k.row.qid,
  kind: kindOf(k),
  scientific: k.row.scientific,
  display: k.naming.display,
  names: commonNames(k.row),
});

const wikiUrl = (title: string) =>
  `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`;

export function toRecord(
  k: Kept,
  tree: Tree,
  ids: ReadonlyMap<string, string>,
  roots: readonly DbRoot[],
): DbRecord {
  const { row } = k;
  const id = (qid: string | null | undefined) => (qid == null ? null : (ids.get(qid) ?? null));
  const root = roots.find((r) => r.qid === tree.rootOf.get(row.qid));
  const representative = id(tree.representativeOf.get(row.qid));
  return {
    id: ids.get(row.qid)!,
    qid: row.qid,
    kind: kindOf(k),
    rank: k.rank,
    scientific: row.scientific,
    display: k.naming.display,
    aliases: k.naming.aliases,
    parent: id(tree.parentOf.get(row.qid)),
    ...(representative !== null && k.rank !== 'species' ? { representative } : {}),
    root: root?.name ?? null,
    ...(root?.class ? { class: root.class } : {}),
    sitelinks: row.sitelinks,
    ...(k.popularity.pageviews === undefined ? {} : { pageviews: k.popularity.pageviews }),
    ...(row.iucn === null ? {} : { iucn: row.iucn }),
    extinct: row.extinct,
    ...(row.enwiki === null ? {} : { wiki: wikiUrl(row.enwiki) }),
    ...(keptByLabelOnly(row) ? { labelOnly: true as const } : {}),
  };
}
