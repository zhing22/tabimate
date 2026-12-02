// npm run puzzles:schedule [-- --from YYYY-MM-DD] [--days 7] [--dry-run] (v3 Step 8)
//
// Plans days from the prompt bank (db/prompts/; scripts/days/schedule.ts): 7
// prompts each, mixed categories, easy first, the weekday theme respected, no
// prompt again within SCHEDULE.reuseDays of a day it was or will be played.
// Writes puzzles-src/{date}.json drafts ("draft": true) with a suggested CR
// for each prompt: a less-known species from its top 20% by popularity. A
// person checks them, removes "draft", and compiles (npm run puzzles:compile).
// Dates that already have a day source (or an older puzzle file) are left alone.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { DB_PATHS } from '../src/config/db.ts';
import { V3_FROM } from '../src/config/days.ts';
import { PROMPTS_PER_DAY } from '../src/config/game.ts';
import { dailyKey, shiftKey } from '../src/core/date.ts';
import { indexDb, levelAnswers, promptIds, type DbIndex } from './days/answers.ts';
import { loadDbAnimals } from './days/dbAnimals.ts';
import * as files from './days/files.ts';
import { planDays, suggestCr, type PlanPrompt } from './days/schedule.ts';
import type { PromptSource } from './days/sources.ts';

const { values } = parseArgs({
  options: {
    from: { type: 'string' },
    days: { type: 'string', default: '7' },
    'dry-run': { type: 'boolean', default: false },
  },
});
const today = dailyKey(new Date());
const from = values.from ?? [shiftKey(today, 1), V3_FROM].sort().at(-1)!;
const LEGACY = DB_PATHS.legacyPuzzles;

/** Every date each prompt was or will be played: day sources, and older puzzle files. */
function usedDates(): Map<string, string[]> {
  const used = new Map<string, string[]>();
  const note = (id: string, date: string) => used.set(id, [...(used.get(id) ?? []), date]);
  for (const date of files.daySourceDates()) {
    for (const p of files.readDaySourceFile(date).prompts) note(p.promptId, date);
  }
  for (const name of existsSync(LEGACY) ? readdirSync(LEGACY) : []) {
    const json = JSON.parse(readFileSync(`${LEGACY}/${name}`, 'utf8')) as {
      prompts: { id: string }[];
    };
    for (const p of json.prompts) note(p.id, name.replace(/\.json$/, ''));
  }
  return used;
}

const index = indexDb(loadDbAnimals().animals);
const prompts = files.readPromptSources();
const answersOf = (s: PromptSource, index: DbIndex) =>
  promptIds(s, { promptId: s.id, cr: [], levels: {} }, index, Infinity).ids.size;
const bank: PlanPrompt[] = [...prompts.values()].map((s) => ({
  id: s.id,
  category: s.category,
  difficulty: s.difficulty,
  tags: s.tags,
  answers: answersOf(s, index),
}));
const taken = new Set([
  ...files.daySourceDates(),
  ...(existsSync(LEGACY) ? readdirSync(LEGACY).map((n) => n.replace(/\.json$/, '')) : []),
]);

/** The suggested CR for a prompt on a date: never a group. */
function crFor(source: PromptSource, date: string): string[] {
  const day = { promptId: source.id, cr: [], levels: {} };
  const { ids } = promptIds(source, day, index);
  const species = levelAnswers(ids, source, day, index.db)
    .map((a) => a.id)
    .filter((id) => index.db.get(id)?.animal.kind === 'species');
  const pick = suggestCr(species, `${date}/${source.id}`);
  return pick ? [pick] : [];
}

for (const plan of planDays(from, Number(values.days), bank, usedDates(), taken)) {
  const day = {
    date: plan.date,
    draft: true,
    prompts: plan.prompts.map((p) => ({
      promptId: p.id,
      cr: crFor(prompts.get(p.id)!, plan.date),
    })),
  };
  const lines = plan.prompts.map((p, i) => {
    const cr = index.db.get(day.prompts[i]!.cr[0] ?? '')?.animal.display ?? '(none)';
    return `  ${p.difficulty.padEnd(6)} ${p.category.padEnd(13)} ${p.id}  CR: ${cr}`;
  });
  console.log(
    `${plan.date}${plan.prompts.length < PROMPTS_PER_DAY ? ` (only ${plan.prompts.length} prompts!)` : ''}\n${lines.join('\n')}`,
  );
  if (!values['dry-run']) {
    writeFileSync(`${DB_PATHS.daySources}/${plan.date}.json`, `${JSON.stringify(day, null, 2)}\n`);
  }
}
console.log(
  values['dry-run'] ? 'Dry run: nothing written.' : `Drafts written to ${DB_PATHS.daySources}/.`,
);
