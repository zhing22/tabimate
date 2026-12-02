// npm run prompts:bank (v3 Step 8): writes the prompt bank (scripts/bank/) into
// db/prompts/, one file per prompt, and reports it by category.
//
// Every entry is first read back with the prompt reader (bank/sources.ts), so
// a bad trait or value stops the run before any file is written. A bank prompt
// whose file exists is never rewritten (the editor may have changed it),
// except `specific`, which follows the data for every prompt (isSpecific). A
// new file's difficulty, unless the bank sets one, comes from its answer count.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { DB_PATHS } from '../src/config/db.ts';
import { BANK } from './bank/index.ts';
import { checkedSource, duplicateId, isSpecific, newPromptJson } from './bank/sources.ts';
import { indexDb, promptIds, type DbIndex } from './days/answers.ts';
import { loadDbAnimals } from './days/dbAnimals.ts';
import { readPromptSources } from './days/files.ts';
import type { PromptSource } from './days/sources.ts';

const twice = duplicateId(BANK);
if (twice) throw new Error(`The bank has "${twice}" twice`);
const checked = BANK.flatMap(({ category, entries }) =>
  entries.map((e) => ({ e, category, source: checkedSource(e, category) })),
);

const index = indexDb(loadDbAnimals().animals);
/** Every answer the rule reaches, uncapped. */
const reach = (source: PromptSource, index: DbIndex) =>
  promptIds(source, { promptId: source.id, cr: [], levels: {} }, index, Infinity).ids.size;
const path = (id: string) => `${DB_PATHS.prompts}/${id}.json`;
const write = (id: string, json: unknown) =>
  writeFileSync(path(id), `${JSON.stringify(json, null, 2)}\n`);

for (const { e, category, source } of checked) {
  if (!existsSync(path(e.id))) write(e.id, newPromptJson(e, category, reach(source, index)));
}

// `specific` for every prompt, bank or not; then the report.
const report = new Map<string, { prompts: number; specific: number; empty: string[] }>();
for (const source of readPromptSources().values()) {
  const count = reach(source, index);
  const json = JSON.parse(readFileSync(path(source.id), 'utf8')) as Record<string, unknown>;
  if (json.specific !== isSpecific(count))
    write(source.id, { ...json, specific: isSpecific(count) });
  const row = report.get(source.category) ?? { prompts: 0, specific: 0, empty: [] };
  row.prompts++;
  if (isSpecific(count)) row.specific++;
  if (count === 0) row.empty.push(source.id);
  report.set(source.category, row);
}
let total = 0;
console.log('category        prompts  specific  no answers');
for (const [category, row] of [...report].sort()) {
  total += row.prompts;
  const counts = `${String(row.prompts).padStart(7)}  ${String(row.specific).padStart(8)}`;
  console.log(`${category.padEnd(15)} ${counts}  ${row.empty.join(', ')}`);
}
console.log(`${total} prompts in ${DB_PATHS.prompts}/`);
