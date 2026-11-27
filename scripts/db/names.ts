// English names for a taxon: which count as common names, which one is shown,
// and which may be aliases. Pure.
import {
  LABEL_COUNTS_AS_COMMON_NAME,
  WIKI_TITLE_COUNTS_AS_COMMON_NAME,
} from '../../src/config/db.ts';
import { normalize } from '../../src/core/matcher/normalize.ts';
import type { TaxonRow } from './queries.ts';

/** "Ursus arctos" and "ursus  arctos" are the same name to a player. */
export const nameKey = (name: string): string => normalize(name);

const stripQualifier = (title: string) => title.replace(/\s*\([^)]*\)\s*$/, '');

/** Which English names besides P1843 count as common names (config/db.ts). */
export interface NameSources {
  readonly label: boolean;
  readonly title: boolean;
}

const CONFIGURED: NameSources = {
  label: LABEL_COUNTS_AS_COMMON_NAME,
  title: WIKI_TITLE_COUNTS_AS_COMMON_NAME,
};
const P1843_ONLY: NameSources = { label: false, title: false };

type Named = Pick<TaxonRow, 'label' | 'commonNames' | 'scientific' | 'enwiki'>;

/**
 * The taxon's English common names, best first and each once (by nameKey):
 * the label (Wikidata's casing is sentence case, proper nouns kept), the
 * English Wikipedia title (qualifier stripped: "Crane (bird)" is "Crane"),
 * then the P1843 names in a stable order. A name that is only the scientific
 * name doesn't count. The label and the title count on their own only as
 * `sources` allows (LABEL_ and WIKI_TITLE_COUNTS_AS_COMMON_NAME); either counts
 * anyway when P1843 lists it.
 */
export function commonNames(row: Named, sources: NameSources = CONFIGURED): string[] {
  const scientific = row.scientific === null ? null : nameKey(row.scientific);
  const listed = new Set(row.commonNames.map(nameKey));
  const allowed = (name: string | null, on: boolean) =>
    name !== null && (on || listed.has(nameKey(name))) ? [name] : [];
  const title = row.enwiki === null ? null : stripQualifier(row.enwiki);
  const seen = new Set<string>();
  const out: string[] = [];
  for (const name of [
    ...allowed(row.label, sources.label),
    ...allowed(title, sources.title),
    ...[...row.commonNames].sort(),
  ]) {
    const key = nameKey(name);
    if (key === '' || key === scientific || seen.has(key)) continue;
    seen.add(key);
    out.push(name.trim());
  }
  return out;
}

/** True when the taxon is kept without any P1843 name: on its label or Wikipedia title alone. */
export const keptByLabelOnly = (row: Named) =>
  commonNames(row, P1843_ONLY).length === 0 && commonNames(row).length > 0;

const sentenceCase = (name: string) => name.charAt(0).toUpperCase() + name.slice(1);

/** Ambiguous names (shared by 2+ species), with the species a person allowed to use one. */
export interface AmbiguityRules {
  /** nameKey -> the QID allowed to use it, or null while unresolved. */
  readonly ambiguous: ReadonlyMap<string, string | null>;
}

export interface Naming {
  readonly display: string;
  readonly aliases: readonly string[];
  /** Every common name was ambiguous, so the display is too. */
  readonly displayAmbiguous: boolean;
}

/**
 * Display = the common name matching the English Wikipedia title where there
 * is one, else the first (the label), skipping ambiguous names while any
 * other is left. Aliases = the other usable common names plus the scientific name.
 */
export function chooseNames(
  row: Pick<TaxonRow, 'qid' | 'label' | 'commonNames' | 'scientific' | 'enwiki'>,
  rules: AmbiguityRules,
): Naming | null {
  const names = commonNames(row);
  if (names.length === 0) return null;
  const usable = (name: string) => {
    const key = nameKey(name);
    return !rules.ambiguous.has(key) || rules.ambiguous.get(key) === row.qid;
  };
  const pool = names.filter(usable);
  const from = pool.length > 0 ? pool : names;
  // Wikipedia titles are sentence case, proper nouns kept ("Lion" not "lion"), so a
  // matching title also gives the casing, over a Title Case P1843 ("Snow Leopard").
  const title = row.enwiki === null ? null : stripQualifier(row.enwiki);
  const matched = title === null ? undefined : from.find((n) => nameKey(n) === nameKey(title));
  const display = matched === undefined ? from[0]! : title!;
  const aliases = pool.filter((n) => n !== (matched ?? display));
  if (row.scientific !== null && nameKey(row.scientific) !== nameKey(display)) {
    aliases.push(row.scientific);
  }
  return { display: sentenceCase(display), aliases, displayAmbiguous: pool.length === 0 };
}

/** Names shared by two or more species: nameKey -> those species' QIDs. */
export function findAmbiguous(
  species: readonly Pick<TaxonRow, 'qid' | 'label' | 'commonNames' | 'scientific' | 'enwiki'>[],
): Map<string, string[]> {
  const owners = new Map<string, string[]>();
  for (const row of species) {
    for (const name of commonNames(row)) {
      const key = nameKey(name);
      owners.set(key, [...(owners.get(key) ?? []), row.qid]);
    }
  }
  return new Map([...owners].filter(([, qids]) => qids.length > 1));
}
