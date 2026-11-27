// The SPARQL the database build sends, and the reader for its rows. Pure.
import { BELOW_SPECIES, EXTINCT_MARKERS, IUCN, RANKS } from '../../src/config/db.ts';
import { list, qidOf, text, valuesOf, type Binding } from './wikidata.ts';

/** One taxon as Wikidata gives it, before anything is kept or named. */
export interface TaxonRow {
  readonly qid: string;
  readonly scientific: string | null;
  /** Rank item (P105), e.g. Q7432 for species; null for unranked clades. */
  readonly rank: string | null;
  readonly label: string | null;
  /** English common names (P1843, en and en-*). */
  readonly commonNames: readonly string[];
  /** Parent taxa (P171); some taxa have more than one. */
  readonly parents: readonly string[];
  readonly sitelinks: number;
  readonly enwiki: string | null;
  /** IUCN code (config/db.ts IUCN), the most severe; null without a listed status. */
  readonly iucn: string | null;
  /** Status items (P141) config/db.ts IUCN doesn't list: never stored, only reported. */
  readonly unknownStatuses: readonly string[];
  readonly extinct: boolean;
}

const wd = (qid: string) => `wd:${qid}`;

/** Orders (rank P105 = order) anywhere below a root. Walks up from every order: far cheaper than down. */
export const ordersQuery = (root: string): string => `SELECT ?order WHERE {
  ?order wdt:P105 ${wd(RANKS.order)} .
  hint:Prior hint:runFirst true .
  ?order wdt:P171+ ${wd(root)} .
  hint:Prior hint:gearing "forward" .
}`;

const COLUMNS = `?taxon (SAMPLE(?name) AS ?scientific) (SAMPLE(?rank) AS ?rankItem)
  (SAMPLE(?label) AS ?enLabel) (SAMPLE(?links) AS ?sitelinks) (SAMPLE(?title) AS ?enwiki)
  (GROUP_CONCAT(DISTINCT STR(?common); separator="|") AS ?commons)
  (GROUP_CONCAT(DISTINCT STRAFTER(STR(?parent), "entity/"); separator="|") AS ?parents)
  (GROUP_CONCAT(DISTINCT STRAFTER(STR(?status), "entity/"); separator="|") AS ?statuses)
  (GROUP_CONCAT(DISTINCT STRAFTER(STR(?type), "entity/"); separator="|") AS ?types)`;

const FACTS = `OPTIONAL { ?taxon wdt:P225 ?name }
  OPTIONAL { ?taxon wdt:P105 ?rank }
  OPTIONAL { ?taxon rdfs:label ?label . FILTER(LANG(?label) = "en") }
  OPTIONAL { ?taxon wdt:P1843 ?common . FILTER(LANGMATCHES(LANG(?common), "en")) }
  ?taxon wikibase:sitelinks ?links .
  OPTIONAL { ?taxon wdt:P171 ?parent }
  OPTIONAL { ?taxon wdt:P141 ?status }
  OPTIONAL { ?taxon wdt:P31 ?type }
  OPTIONAL { ?article schema:about ?taxon ; schema:isPartOf <https://en.wikipedia.org/> ;
             schema:name ?title }`;

/**
 * Every taxon in the subtrees of some roots (the roots included), except
 * subspecies and below, and species without an English name of some kind:
 * those can never be kept. Higher taxa all come back, named or not, because
 * the tree walks through them (tribes, subfamilies, unranked clades).
 */
export const subtreeQuery = (roots: readonly string[]): string => `SELECT ${COLUMNS} WHERE {
  ${valuesOf('root', roots)}
  ?taxon wdt:P171* ?root .
  ${FACTS}
  FILTER(!BOUND(?rank) || ?rank NOT IN (${BELOW_SPECIES.map(wd).join(', ')}))
  FILTER(!BOUND(?rank) || ?rank != ${wd(RANKS.species)} || BOUND(?common) ||
         (BOUND(?label) && BOUND(?name) && LCASE(STR(?label)) != LCASE(STR(?name))))
} GROUP BY ?taxon`;

/**
 * The direct children (P171) of some taxa, kept by the same rules as
 * subtreeQuery. No transitive path, so it stays cheap however big the tree
 * below is: the walk for a subtree too big for subtreeQuery, one level at a time.
 */
export const childRowsQuery = (parents: readonly string[]): string => `SELECT ${COLUMNS} WHERE {
  ${valuesOf('up', parents)}
  ?taxon wdt:P171 ?up .
  ${FACTS}
  FILTER(!BOUND(?rank) || ?rank NOT IN (${BELOW_SPECIES.map(wd).join(', ')}))
  FILTER(!BOUND(?rank) || ?rank != ${wd(RANKS.species)} || BOUND(?common) ||
         (BOUND(?label) && BOUND(?name) && LCASE(STR(?label)) != LCASE(STR(?name))))
} GROUP BY ?taxon`;

/**
 * Species below some parents that subtreeQuery and childRowsQuery leave out:
 * no English P1843 and a label that is only the scientific name, but an
 * English Wikipedia article, whose title is their common name (Rangifer
 * tarandus is "Reindeer"; names.ts counts it). No transitive path.
 */
export const titledSpeciesQuery = (parents: readonly string[]): string => `SELECT ${COLUMNS} WHERE {
  ${valuesOf('up', parents)}
  ?taxon wdt:P171 ?up ; wdt:P105 ${wd(RANKS.species)} .
  FILTER EXISTS { ?enArticle schema:about ?taxon ; schema:isPartOf <https://en.wikipedia.org/> }
  FILTER NOT EXISTS { ?taxon wdt:P1843 ?enName . FILTER(LANGMATCHES(LANG(?enName), "en")) }
  ${FACTS}
} GROUP BY ?taxon`;

/** The same columns for some taxa themselves (the roots, a subtree that had to be split). */
export const itemsQuery = (qids: readonly string[]): string => `SELECT ${COLUMNS} WHERE {
  ${valuesOf('taxon', qids)}
  ${FACTS}
} GROUP BY ?taxon`;

/** Scientific names (P225) of some items: the old animals.json entries, by their article's item. */
export const scientificNamesQuery = (qids: readonly string[]): string => `SELECT ?item ?name WHERE {
  ${valuesOf('item', qids)}
  ?item wdt:P225 ?name .
}`;

// wdt: gives only the best-ranked statements, so two statuses are rare; the more severe wins.
const SEVERITY = ['EX', 'EW', 'CR', 'EN', 'VU', 'NT', 'LC', 'DD'];
const severity = (code: string) => {
  const i = SEVERITY.indexOf(code);
  return i < 0 ? SEVERITY.length : i;
};
/** The most severe listed IUCN code among some status items, or null. */
export const iucnOf = (statuses: readonly string[]): string | null =>
  statuses
    .flatMap((s) => (IUCN[s] === undefined ? [] : [IUCN[s]]))
    .sort((a, b) => severity(a) - severity(b))[0] ?? null;

/** One row of subtreeQuery or itemsQuery. */
export function readTaxonRow(b: Binding): TaxonRow {
  const statuses = list(b, 'statuses');
  const types = list(b, 'types');
  const rank = text(b, 'rankItem');
  return {
    qid: qidOf(text(b, 'taxon') ?? ''),
    scientific: text(b, 'scientific'),
    rank: rank === null ? null : qidOf(rank),
    label: text(b, 'enLabel'),
    commonNames: list(b, 'commons'),
    parents: list(b, 'parents').sort(),
    sitelinks: Number(text(b, 'sitelinks') ?? 0),
    enwiki: text(b, 'enwiki'),
    iucn: iucnOf(statuses),
    unknownStatuses: statuses.filter((s) => IUCN[s] === undefined),
    extinct:
      statuses.some((s) => (EXTINCT_MARKERS.statuses as readonly string[]).includes(s)) ||
      types.some((t) => (EXTINCT_MARKERS.types as readonly string[]).includes(t)),
  };
}
