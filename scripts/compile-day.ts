// npm run puzzles:compile [-- <date> | --all-unreleased] [--verbose] (v3 Step 6)
//
// Compiles each day source (puzzles-src/{date}.json, prompts from db/prompts/)
// against the built database into public/data/days/{date}.json, which the game
// plays from V3_FROM on, then rebuilds the name shards (public/data/animals/)
// and name-prefix files (public/data/names/). A released day is never
// rewritten: live (today or earlier in SGT) or recorded in
// scripts/released-puzzles.json. A draft (planned by npm run puzzles:schedule,
// "draft": true) waits for a person. Nothing is written for a day with
// problems; the exit code is 1 if any day had one. The work is in
// days/compileDates.ts, which the day editor's dev API shares.
import { parseArgs } from 'node:util';
import { V3_FROM } from '../src/config/days.ts';
import { dailyKey } from '../src/core/date.ts';
import {
  compileDate,
  loadCompileContext,
  rebuildShardsAndNames,
  refusal,
  type CompileLog,
} from './days/compileDates.ts';
import * as files from './days/files.ts';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    'all-unreleased': { type: 'boolean', default: false },
    verbose: { type: 'boolean', default: false },
  },
});
const all = values['all-unreleased'];
const today = dailyKey(new Date());
const dates = all
  ? files.daySourceDates().filter((d) => d >= V3_FROM && refusal(d, today) === null)
  : positionals;
// --all-unreleased with nothing new still rebuilds the shards and names below.
if (dates.length === 0 && !all) {
  console.error('Nothing to compile: give a date, or --all-unreleased.');
  process.exit(1);
}

const log: CompileLog = { info: (l) => console.log(l), error: (l) => console.error(l) };
const ctx = loadCompileContext();
if (ctx.refused > 0) {
  console.warn(`${ctx.refused} database animals refused by the reader (left out).`);
}
if (values.verbose) for (const note of ctx.notes) console.log(`  db: ${note}`);

let failed = false;
for (const date of dates) {
  const refused = refusal(date, today);
  if (refused) {
    console.error(`${date}: refused, ${refused}. Change a future day instead.`);
    failed = true;
    continue;
  }
  if (files.readDaySourceFile(date).draft) {
    // Planned drafts wait for a person; asked for by date, a draft is an error.
    const why = `${date}: not compiled, a draft: check its prompts and CRs, then remove "draft".`;
    if (all) console.log(why);
    else {
      console.error(why);
      failed = true;
    }
    continue;
  }
  if (!compileDate(ctx, date, log, values.verbose)) failed = true;
}
rebuildShardsAndNames(ctx, log);
if (failed) process.exit(1);
