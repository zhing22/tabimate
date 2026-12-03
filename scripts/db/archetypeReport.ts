// The archetype report (v3 Step 10, db/archetype-report.md): how many database
// animals each sheet draws, how many still have no palette, and the orders
// and families whose animals only get a whole-class sheet: the taxa to add to
// db/archetypes.json (or draw a sheet for) next. Pure.
import { CLASS_ART, DEFAULT_ART } from '../../src/config/animalArt.ts';

export interface ReportAnimal {
  readonly id: string;
  readonly archetype: string;
  readonly palette?: string | undefined;
}

export interface ReportTaxon {
  readonly scientific: string;
  readonly display: string;
  readonly rank: string;
}

/** The sheets that stand for a whole class (or nothing at all): the last resorts. */
export const CLASS_SHEETS: ReadonlySet<string> = new Set([
  ...Object.values(CLASS_ART).map((a) => a.archetype),
  DEFAULT_ART.archetype,
]);

const UNMAPPED_RANKS = new Set(['order', 'family']);

function count<K>(map: Map<K, number>, key: K) {
  map.set(key, (map.get(key) ?? 0) + 1);
}

/** Orders and families above animals left on a class sheet, most animals first. */
export function unmappedTaxa(
  animals: Iterable<ReportAnimal>,
  ancestorsOf: (id: string) => readonly ReportTaxon[],
): [taxon: ReportTaxon & { sheet: string }, animals: number][] {
  const counts = new Map<string, number>();
  const taxa = new Map<string, ReportTaxon & { sheet: string }>();
  for (const a of animals) {
    if (!CLASS_SHEETS.has(a.archetype)) continue;
    for (const t of ancestorsOf(a.id)) {
      if (!UNMAPPED_RANKS.has(t.rank)) continue;
      taxa.set(t.scientific, { ...t, sheet: a.archetype });
      count(counts, t.scientific);
    }
  }
  return [...counts]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([name, n]) => [taxa.get(name)!, n]);
}

/** The "Animals per archetype" section: each sheet and how many animals it draws. */
function perArchetype(animals: readonly ReportAnimal[]): string[] {
  const per = new Map<string, number>();
  for (const a of animals) count(per, a.archetype);
  const rows = [...per].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  return [
    '## Animals per archetype',
    '',
    '| Archetype | Animals |',
    '| --- | ---: |',
    ...rows.map(([name, n]) => `| ${name}${CLASS_SHEETS.has(name) ? ' (class)' : ''} | ${n} |`),
  ];
}

/** The "Unmapped taxa" section: the orders and families to map or draw next. */
function unmappedSection(unmapped: ReturnType<typeof unmappedTaxa>, top: number): string[] {
  return [
    `## Unmapped taxa (top ${top})`,
    '',
    'Orders and families whose animals get only a class sheet: map them in db/archetypes.json, or draw a sheet.',
    '',
    '| Taxon | Rank | Animals | Now drawn by |',
    '| --- | --- | ---: | --- |',
    ...unmapped.map(
      ([t, n]) => `| ${t.scientific} (${t.display}) | ${t.rank} | ${n} | ${t.sheet} |`,
    ),
  ];
}

export function archetypeReport(
  animals: readonly ReportAnimal[],
  ancestorsOf: (id: string) => readonly ReportTaxon[],
  top: number,
): string {
  const noPalette = animals.filter((a) => !a.palette).length;
  const onClass = animals.filter((a) => CLASS_SHEETS.has(a.archetype)).length;
  return [
    '# Archetypes',
    '',
    `${animals.length} database animals, every one drawn by an archetype; ` +
      `${onClass} by a whole-class sheet, ${noPalette} without a palette (drawn as emoji).`,
    '',
    ...perArchetype(animals),
    '',
    ...unmappedSection(unmappedTaxa(animals, ancestorsOf).slice(0, top), top),
    '',
  ].join('\n');
}
