// npx tsx scripts/db/traits/applyColourDrafts.ts <drafts.txt> <batch> [batch...]
// Writes drafted colours into db/colour-batches/NNN.json as source 'ai-draft',
// reviewed false. A drafts file has one line per species:
//   id: colours / patterns [/ s]      e.g. "blue-jay: blue,white / / s"
// "s" marks blue as structural; "id: -" means unknown (left blank). Every value
// is checked against config/traits.ts; an entry a person reviewed is never touched.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { DB_PATHS } from '../../../src/config/db.ts';
import { COLOURS, PATTERNS } from '../../../src/config/traits.ts';
import { batchFile, type ColourBatch, type ColourEntry } from './colourBatches.ts';

type Draft = Pick<ColourEntry, 'colours' | 'pattern' | 'blueSource'> | null;

function values<T extends string>(id: string, text: string, allowed: readonly T[]): T[] | null {
  const list = text ? text.split(',').map((v) => v.trim()) : [];
  for (const v of list)
    if (!allowed.includes(v as T)) throw new Error(`${id}: "${v}" is not allowed`);
  return list.length > 0 ? (list as T[]) : null;
}

function parseDrafts(text: string): Map<string, Draft> {
  const out = new Map<string, Draft>();
  for (const line of text.trim().split(/\r?\n/)) {
    const [id = '', rest = ''] = line.split(': ');
    if (rest.trim() === '-') {
      out.set(id, null);
      continue;
    }
    const [colours = '', pattern = '', blue = ''] = rest.split('/').map((s) => s.trim());
    out.set(id, {
      colours: values(id, colours, COLOURS),
      pattern: values(id, pattern, PATTERNS),
      blueSource: blue === 's' ? 'structural' : null,
    });
  }
  return out;
}

const apply = (entry: ColourEntry, draft: Draft): ColourEntry => ({
  ...entry,
  colours: draft?.colours ?? null,
  pattern: draft?.pattern ?? null,
  blueSource: draft?.blueSource ?? null,
  source: 'ai-draft',
  reviewed: false,
});

const [draftsFile, ...batches] = process.argv.slice(2);
if (!draftsFile || batches.length === 0)
  throw new Error('usage: applyColourDrafts <drafts.txt> <batch>...');
const drafts = parseDrafts(readFileSync(draftsFile, 'utf8'));
const missing: string[] = [];
for (const n of batches) {
  const file = join(DB_PATHS.colourBatches, batchFile(Number(n)));
  const batch = JSON.parse(readFileSync(file, 'utf8')) as ColourBatch;
  const species = batch.species.map((s) => {
    if (s.reviewed || !drafts.has(s.id)) {
      if (!s.reviewed) missing.push(s.id);
      return s;
    }
    return apply(s, drafts.get(s.id)!);
  });
  writeFileSync(file, `${JSON.stringify({ ...batch, species }, null, 2)}\n`);
}
console.log(
  `Applied ${drafts.size} drafts. Not drafted yet: ${missing.length} ${missing.join(' ')}`,
);
