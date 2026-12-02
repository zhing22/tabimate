// npm run prompts:bank (v3 Step 8): writes the prompt bank (scripts/bank/) into
// db/prompts/, one file per prompt, and reports it by category.
//
// A bank prompt whose file exists is never rewritten (the editor may have
// changed it), except `specific`, which follows the data for every prompt:
// true when the database can't reach SPECIFIC_BELOW answers (counted before
// PROMPT_MAX_ANSWERS). A new file's difficulty, unless the bank sets one, comes
// from its answer count (BANK_DIFFICULTY).
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { DB_PATHS } from '../src/config/db.ts';
import { BANK_DIFFICULTY, SPECIFIC_BELOW } from '../src/config/days.ts';
import type { PromptDifficulty } from '../src/config/days.ts';
import { BANK } from './bank/index.ts';
import type { BankEntry } from './bank/rules.ts';
import { indexDb, promptIds, type DbIndex } from './days/answers.ts';
import { loadDbAnimals } from './days/dbAnimals.ts';
import { readPromptSources } from './days/files.ts';
import type { PromptSource } from './days/sources.ts';

const difficultyOf = (count: number): PromptDifficulty =>
  count >= BANK_DIFFICULTY.easyFrom
    ? 'easy'
    : count >= BANK_DIFFICULTY.mediumFrom
      ? 'medium'
      : 'hard';

/** Every answer the rule reaches, uncapped. */
const reach = (source: PromptSource, index: DbIndex) =>
  promptIds(source, { promptId: source.id, cr: [], levels: {} }, index, Infinity).ids.size;

function sourceOf(e: BankEntry, category: string): PromptSource {
  return {
    id: e.id,
    text: e.text,
    category,
    difficulty: e.difficulty ?? 'easy',
    rule: e.rule,
    include: [],
    exclude: [],
    levels: {},
    specific: false,
    tags: e.tags ?? [],
  };
}

const index = indexDb(loadDbAnimals().animals);
const path = (id: string) => `${DB_PATHS.prompts}/${id}.json`;
const ids = new Set<string>();
for (const { category, entries } of BANK) {
  for (const e of entries) {
    if (ids.has(e.id)) throw new Error(`The bank has "${e.id}" twice`);
    ids.add(e.id);
    if (existsSync(path(e.id))) continue;
    const source = sourceOf(e, category);
    const count = reach(source, index);
    const json = { ...source, difficulty: e.difficulty ?? difficultyOf(count) };
    writeFileSync(path(e.id), `${JSON.stringify(json, null, 2)}\n`);
  }
}

// `specific` for every prompt, bank or not; then the report.
const report = new Map<string, { prompts: number; specific: number; empty: string[] }>();
for (const source of readPromptSources().values()) {
  const count = reach(source, index);
  const specific = count < SPECIFIC_BELOW;
  const json = JSON.parse(readFileSync(path(source.id), 'utf8')) as Record<string, unknown>;
  if (json.specific !== specific)
    writeFileSync(path(source.id), `${JSON.stringify({ ...json, specific }, null, 2)}\n`);
  const row = report.get(source.category) ?? { prompts: 0, specific: 0, empty: [] };
  row.prompts++;
  if (specific) row.specific++;
  if (count === 0) row.empty.push(source.id);
  report.set(source.category, row);
}
let total = 0;
console.log('category        prompts  specific  no answers');
for (const [category, row] of [...report].sort()) {
  total += row.prompts;
  console.log(
    `${category.padEnd(15)} ${String(row.prompts).padStart(7)}  ${String(row.specific).padStart(8)}  ${row.empty.join(', ')}`,
  );
}
console.log(`${total} prompts in ${DB_PATHS.prompts}/`);
