// npm run db:archetypes (v3 Step 10): resolves every database animal's
// archetype as the compiler does (db/archetypes.json, hand-set art, class
// sheets) and writes db/archetype-report.md (scripts/db/archetypeReport.ts).
import { writeFileSync } from 'node:fs';
import { DB_PATHS } from '../../src/config/db.ts';
import { ARCHETYPE_REPORT } from '../../src/config/sprites.ts';
import { loadDbAnimals } from '../days/dbAnimals.ts';
import { archetypeReport, type ReportTaxon } from './archetypeReport.ts';
import { readTaxa } from './files.ts';
import type { DbRecord } from './types.ts';

const records = new Map(readTaxa(DB_PATHS.taxa).map((r) => [r.id, r]));
const { animals } = loadDbAnimals();

/** The kept groups above an animal, nearest first. */
function ancestorsOf(id: string): ReportTaxon[] {
  const out: ReportTaxon[] = [];
  const seen = new Set<string>();
  for (let r: DbRecord | undefined = records.get(records.get(id)?.parent ?? ''); r;) {
    if (seen.has(r.id)) break;
    seen.add(r.id);
    if (r.scientific) out.push({ scientific: r.scientific, display: r.display, rank: r.rank });
    r = records.get(r.parent ?? '');
  }
  return out;
}

const rows = [...animals.values()].map((d) => ({
  id: d.animal.id,
  archetype: d.art.archetype,
  palette: d.art.palette,
}));
writeFileSync(DB_PATHS.archetypeReport, archetypeReport(rows, ancestorsOf, ARCHETYPE_REPORT.top));
console.log(`Wrote ${DB_PATHS.archetypeReport}: ${rows.length} animals.`);
