// The Animal atlas's view (dev/animals.html): the filtering, sorting and grid
// rows the query (query.ts) makes of some 80,000 animals, and the CSV of what
// is shown. Pure and tested.
import type { AnimalFlag } from '../../config/animalAtlas';
import type { AtlasAnimal } from './catalogueFormat';
import type { AtlasQuery, AtlasSort, FlagFilter } from './query';

export {
  DEFAULT_QUERY,
  readQuery,
  SORTS,
  writeQuery,
  type AtlasQuery,
  type AtlasSort,
} from './query';

/** Each animal's flags, from art/animal-review.json. */
export type FlagsOf = (id: string) => readonly AnimalFlag[];

function flagMatches(want: FlagFilter, flags: readonly AnimalFlag[]): boolean {
  if (!want) return true;
  if (want === 'any') return flags.length > 0;
  if (want === 'none') return flags.length === 0;
  return flags.includes(want);
}

/** Lowercased name and scientific name, to search in. */
export const haystackOf = (a: AtlasAnimal) => `${a.display}\n${a.scientific}`.toLowerCase();

/** The animals the query lets through; `ignoreClass` for counting each class's chip. */
export function filterAnimals(
  animals: readonly AtlasAnimal[],
  query: AtlasQuery,
  flagsOf: FlagsOf,
  haystack: (a: AtlasAnimal) => string = haystackOf,
  ignoreClass = false,
): AtlasAnimal[] {
  const text = query.q.trim().toLowerCase();
  return animals.filter(
    (a) =>
      (ignoreClass || !query.cls || a.class === query.cls) &&
      (!query.arch || a.archetype === query.arch) &&
      (!query.sprite || a.sprite === query.sprite) &&
      (!query.palette || a.paletteSource === query.palette) &&
      flagMatches(query.flag, flagsOf(a.id)) &&
      (!text || haystack(a).includes(text)),
  );
}

/** How many animals each class has under the other filters, most first. */
export function classCounts(
  animals: readonly AtlasAnimal[],
  query: AtlasQuery,
  flagsOf: FlagsOf,
  haystack?: (a: AtlasAnimal) => string,
): [string, number][] {
  const counts = new Map<string, number>();
  for (const a of filterAnimals(animals, query, flagsOf, haystack, true))
    counts.set(a.class, (counts.get(a.class) ?? 0) + 1);
  return [...counts].sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0]));
}

const COMPARE: Readonly<Record<AtlasSort, (a: AtlasAnimal, b: AtlasAnimal) => number>> = {
  popularity: (a, b) => a.rank - b.rank,
  az: (a, b) => a.display.localeCompare(b.display) || a.rank - b.rank,
  archetype: (a, b) => a.archetype.localeCompare(b.archetype) || a.rank - b.rank,
};

export const sortAnimals = (animals: readonly AtlasAnimal[], sort: AtlasSort): AtlasAnimal[] =>
  [...animals].sort(COMPARE[sort]);

export type GridRow =
  | { readonly kind: 'header'; readonly archetype: string; readonly count: number }
  | { readonly kind: 'cells'; readonly from: number; readonly to: number };

/**
 * The grid's rows for a sorted list, `columns` cells a row. Grouped, the list
 * is gathered by archetype (the largest group first, each in the chosen
 * order), each group under a header row; returns the reordered list too.
 */
export function gridRows(
  sorted: readonly AtlasAnimal[],
  columns: number,
  group: boolean,
): { readonly order: AtlasAnimal[]; readonly rows: GridRow[] } {
  const cols = Math.max(1, columns);
  const cellRows = (from: number, to: number): GridRow[] =>
    Array.from({ length: Math.ceil((to - from) / cols) }, (_, i) => ({
      kind: 'cells',
      from: from + i * cols,
      to: Math.min(to, from + (i + 1) * cols),
    }));
  if (!group) return { order: [...sorted], rows: cellRows(0, sorted.length) };
  const groups = new Map<string, AtlasAnimal[]>();
  for (const a of sorted) {
    const members = groups.get(a.archetype);
    if (members) members.push(a);
    else groups.set(a.archetype, [a]);
  }
  const ordered = [...groups].sort((x, y) => y[1].length - x[1].length || x[0].localeCompare(y[0]));
  const order: AtlasAnimal[] = [];
  const rows: GridRow[] = [];
  for (const [archetype, members] of ordered) {
    rows.push({ kind: 'header', archetype, count: members.length });
    for (const row of cellRows(order.length, order.length + members.length)) rows.push(row);
    for (const a of members) order.push(a);
  }
  return { order, rows };
}

/** The row to show the animal at `index` of the order: its group's header when it is the group's first. */
export function rowOf(rows: readonly GridRow[], index: number): number {
  const row = rows.findIndex((r) => r.kind === 'cells' && index >= r.from && index < r.to);
  if (row < 0) return 0;
  const cells = rows[row] as Extract<GridRow, { kind: 'cells' }>;
  return row > 0 && rows[row - 1]!.kind === 'header' && cells.from === index ? row - 1 : row;
}

const CSV_COLUMNS = [
  'id',
  'display',
  'class',
  'archetype',
  'sprite source',
  'palette source',
  'popularity',
];

const csvCell = (value: string | number) => {
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

/** The list as CSV: the columns above, popularity as the rank (1 is the best known). */
export function toCsv(animals: readonly AtlasAnimal[]): string {
  const lines = animals.map((a) =>
    [a.id, a.display, a.class, a.archetype, a.sprite, a.paletteSource, a.rank]
      .map(csvCell)
      .join(','),
  );
  return [CSV_COLUMNS.join(','), ...lines].join('\n') + '\n';
}
