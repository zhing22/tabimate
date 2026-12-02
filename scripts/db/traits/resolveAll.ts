// Every database record's traits (core/traitResolve.ts), with its origin per
// trait and its popularity band for the coverage report. Pure.
import { DB_TRAITS } from '../../../src/config/dbTraits.ts';
import { dropInapplicable, originLabel, resolveTraits } from '../../../src/core/traitResolve.ts';
import type { AnimalTraits } from '../../../src/core/types.ts';
import { ancestorsNearestFirst, type Parents } from '../ancestry.ts';
import { comparePopularity } from '../popularity.ts';
import type { DbRecord } from '../types.ts';
import type { CoverageRow } from './coverage.ts';
import { sourcesFor, type SourceData } from './sources.ts';

export interface TraitsLine {
  readonly id: string;
  readonly traits: AnimalTraits;
  readonly from: Readonly<Record<string, string>>;
}

export interface ResolveAllInput {
  readonly records: readonly DbRecord[];
  readonly parents: Parents;
  readonly rules: ReadonlyMap<string, AnimalTraits>;
  readonly curated: ReadonlyMap<string, AnimalTraits>;
  readonly sources: SourceData;
}

const popularity = (r: DbRecord) => ({
  qid: r.qid,
  sitelinks: r.sitelinks,
  ...(r.pageviews === undefined ? {} : { pageviews: r.pageviews }),
});

/** The band labels: "Top 1000", "1001-5000", ..., "Rest". */
export const bandLabels = (bands: readonly number[] = DB_TRAITS.bands): string[] => [
  `Top ${bands[0]}`,
  ...bands.slice(1).map((n, i) => `${bands[i]! + 1}-${n}`),
  'Rest',
];

/** The band of the record at `rank` (0 = most popular). */
const bandOf = (rank: number, bands: readonly number[] = DB_TRAITS.bands) => {
  const i = bands.findIndex((n) => rank < n);
  return i < 0 ? bands.length : i;
};

export function resolveAll(input: ResolveAllInput): {
  lines: TraitsLine[];
  rows: CoverageRow[];
  unusedRules: string[];
} {
  const ranked = [...input.records].sort((a, b) => comparePopularity(popularity(a), popularity(b)));
  const used = new Set<string>();
  const lines: TraitsLine[] = [];
  const rows: CoverageRow[] = [];
  ranked.forEach((r, rank) => {
    const ancestors = ancestorsNearestFirst(r.qid, input.parents);
    for (const q of [r.qid, ...ancestors]) if (input.rules.has(q)) used.add(q);
    const { traits, from } = dropInapplicable(
      resolveTraits({
        qid: r.qid,
        ancestors,
        rules: input.rules,
        sources: sourcesFor(r, input.sources),
        curated: input.curated.get(r.id),
      }),
    );
    const labels = Object.fromEntries(Object.entries(from).map(([k, o]) => [k, originLabel(o)]));
    lines.push({ id: r.id, traits, from: labels });
    rows.push({ root: r.root ?? '(no root)', band: bandOf(rank), traits, from: labels });
  });
  const unusedRules = [...input.rules.keys()].filter((q) => !used.has(q));
  return { lines: lines.sort((a, b) => a.id.localeCompare(b.id)), rows, unusedRules };
}
