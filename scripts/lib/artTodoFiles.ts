// Reads what art/todo.md is made from: the upcoming compiled days, the
// database's popularity and names, and which animals have their own real
// sheet (curated.json); then writes it (scripts/lib/artTodo.ts ranks).
import { writeFileSync } from 'node:fs';
import { DB_PATHS } from '../../src/config/db.ts';
import { ART_TODO } from '../../src/config/sprites.ts';
import { byPopularity } from '../../src/core/autoLevels.ts';
import { readJsonOr, readTaxa } from '../db/files.ts';
import { readBundles } from '../days/files.ts';
import {
  artTodo,
  percentiles,
  todoMarkdown,
  upcomingAppearances,
  type TodoDay,
} from './artTodo.ts';

/** Writes art/todo.md; `realSheets` are the sheets that are not placeholders. */
export function writeArtTodo(realSheets: ReadonlySet<string>, today: string, top: number): string {
  const species = readTaxa(DB_PATHS.taxa).filter((r) => r.kind === 'species');
  const ranked = species
    .map((r) => ({
      id: r.id,
      kind: r.kind,
      groups: [],
      popularity: [r.pageviews ?? -1, r.sitelinks],
    }))
    .sort(byPopularity)
    .map((c) => c.id);
  const names = new Map(species.map((r) => [r.id, r.display]));
  const curated = readJsonOr<Record<string, { archetype?: string }>>(DB_PATHS.curated, {});
  const days = [...readBundles().values()] as TodoDay[];
  const rows = artTodo(
    {
      appearances: upcomingAppearances(days, today),
      popularity: percentiles(ranked),
      display: (id) => names.get(id) ?? id,
      bespoke: (id) => realSheets.has(curated[id]?.archetype ?? ''),
    },
    top,
  );
  writeFileSync(ART_TODO.file, todoMarkdown(rows, today));
  return `Wrote ${ART_TODO.file}: the next ${rows.length} species to draw (first: ${rows[0]?.display ?? 'none'}).`;
}
