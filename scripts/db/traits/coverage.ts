// db/trait-report.md: per trait, how many animals have it, by popularity band
// and by class (the record's root), and where the values came from. Pure.
import type { AnimalTraits } from '../../../src/core/types.ts';
import { TRAIT_KEYS } from '../../../src/data/readAnimal.ts';

export interface CoverageRow {
  readonly root: string;
  /** Index into the band labels (0 = the most popular band). */
  readonly band: number;
  readonly traits: AnimalTraits;
  /** Origin label per trait ("curated", "eltontraits", "rule:Q5113"). */
  readonly from: Readonly<Partial<Record<string, string>>>;
}

/** How many classes get their own column in the by-class table; the rest are summed. */
const CLASS_COLUMNS = 8;

const pct = (n: number, of: number) => (of === 0 ? '–' : `${Math.round((n / of) * 100)}%`);
const line = (cells: readonly (string | number)[]) => `| ${cells.join(' | ')} |`;
const head = (cells: readonly string[]) => [
  line(cells),
  line(cells.map((_, i) => (i === 0 ? '---' : '---:'))),
];
const has = (row: CoverageRow, key: string) => key in row.traits;

function byBand(rows: readonly CoverageRow[], bands: readonly string[]): string[] {
  const groups = bands.map((_, i) => rows.filter((r) => r.band === i));
  return [
    ...head(['Trait', 'All', ...bands]),
    ...TRAIT_KEYS.map((key) =>
      line([
        key,
        `${rows.filter((r) => has(r, key)).length} (${pct(rows.filter((r) => has(r, key)).length, rows.length)})`,
        ...groups.map((g) => pct(g.filter((r) => has(r, key)).length, g.length)),
      ]),
    ),
  ];
}

function byClass(rows: readonly CoverageRow[]): string[] {
  const sizes = new Map<string, number>();
  for (const r of rows) sizes.set(r.root, (sizes.get(r.root) ?? 0) + 1);
  const named = [...sizes]
    .sort((a, b) => b[1] - a[1])
    .slice(0, CLASS_COLUMNS)
    .map(([n]) => n);
  const columns = [
    ...named.map((n) => rows.filter((r) => r.root === n)),
    rows.filter((r) => !named.includes(r.root)),
  ];
  return [
    ...head(['Trait', ...named.map((n) => `${n} (${sizes.get(n)})`), 'Other']),
    ...TRAIT_KEYS.map((key) =>
      line([key, ...columns.map((c) => pct(c.filter((r) => has(r, key)).length, c.length))]),
    ),
  ];
}

/** Where each trait's values came from: curated, each source, or rules. */
function origins(rows: readonly CoverageRow[]): string[] {
  const kinds = new Set<string>();
  for (const r of rows)
    for (const o of Object.values(r.from)) if (o) kinds.add(o.startsWith('rule:') ? 'rules' : o);
  const cols = [...kinds].sort();
  return [
    ...head(['Trait', ...cols]),
    ...TRAIT_KEYS.map((key) =>
      line([
        key,
        ...cols.map(
          (c) =>
            rows.filter((r) => {
              const o = r.from[key];
              return o !== undefined && (o === c || (c === 'rules' && o.startsWith('rule:')));
            }).length,
        ),
      ]),
    ),
  ];
}

export function renderCoverage(
  rows: readonly CoverageRow[],
  bands: readonly string[],
  notes: { readonly generated: string; readonly unusedRules: readonly string[] },
): string {
  return [
    '# Trait coverage',
    '',
    `Generated ${notes.generated} by \`npm run db:traits\`. ${rows.length} animals. Do not edit; rerun.`,
    '',
    '## By popularity band',
    '',
    ...byBand(rows, bands),
    '',
    '## By class (root)',
    '',
    ...byClass(rows),
    '',
    '## Where the values came from',
    '',
    ...origins(rows),
    '',
    `## Rules that reach no animal (${notes.unusedRules.length})`,
    '',
    notes.unusedRules.length === 0 ? 'None.' : notes.unusedRules.map((r) => `- ${r}`).join('\n'),
    '',
  ].join('\n');
}
