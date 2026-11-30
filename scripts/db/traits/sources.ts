// The source data for one database record, most trusted first, as
// core/traitResolve.ts takes it. Each source is one small importer
// (elton.ts, continents.ts, colourBatches.ts); this only lines them up. Pure.
import type { Continent } from '../../../src/config/traits.ts';
import type { AnimalTraits } from '../../../src/core/types.ts';
import { nameKey } from '../names.ts';
import type { DbRecord } from '../types.ts';

export interface SourceData {
  /** EltonTraits diet and activity, by nameKey(scientific name). */
  readonly elton: ReadonlyMap<string, AnimalTraits>;
  /** Wikidata ranges, by QID. */
  readonly ranges: ReadonlyMap<string, readonly Continent[]>;
  /** GBIF continents (gbif.ts), by QID. */
  readonly gbif: ReadonlyMap<string, readonly Continent[]>;
  /** Drafted colours and patterns, by record id. */
  readonly colours: ReadonlyMap<string, AnimalTraits>;
}

type Source = { readonly source: string; readonly traits: AnimalTraits };

const LIVING = new Set(['LC', 'NT', 'VU', 'EN', 'CR', 'DD']);

/**
 * Wikidata's own facts from the build: the IUCN status, and extinct when it is
 * marked (or not extinct when a living status is listed); with neither, unknown.
 */
export function wikidataTraits(r: Pick<DbRecord, 'iucn' | 'extinct'>): AnimalTraits {
  const iucn = r.iucn as AnimalTraits['iucn'];
  const extinct = r.extinct ? true : iucn !== undefined && LIVING.has(iucn) ? false : undefined;
  return {
    ...(iucn === undefined ? {} : { iucn }),
    ...(extinct === undefined ? {} : { extinct }),
  };
}

/** The record's sources, in precedence order; empty ones are left out. */
export function sourcesFor(r: DbRecord, data: SourceData): Source[] {
  const continents = data.ranges.get(r.qid);
  const gbif = data.gbif.get(r.qid);
  const candidates: Source[] = [
    { source: 'wikidata', traits: wikidataTraits(r) },
    {
      source: 'eltontraits',
      traits: r.scientific ? (data.elton.get(nameKey(r.scientific)) ?? {}) : {},
    },
    { source: 'wikidata-range', traits: continents ? { continent: continents } : {} },
    { source: 'gbif', traits: gbif ? { continent: gbif } : {} },
    { source: 'ai-draft', traits: data.colours.get(r.id) ?? {} },
  ];
  return candidates.filter((s) => Object.keys(s.traits).length > 0);
}
