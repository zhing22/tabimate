// npm run encounters:draft [-- <date>... | --all-unreleased] [--force] [--dry-run] (v3 Step 9)
//
// Drafts each day's wild encounters (scripts/encounters/) into its day source,
// puzzles-src/{date}.json, with "encountersDraft": true: the compiler refuses
// the day until a person reviews them in the day editor (/dev/days.html) and
// the flag is gone. A day whose encounters were already reviewed is left
// alone unless --force; released days never change. --dry-run prints the
// drafts and writes nothing.
import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { DB_PATHS } from '../src/config/db.ts';
import { V3_FROM } from '../src/config/days.ts';
import { dailyKey } from '../src/core/date.ts';
import { loadCompileContext, refusal } from './days/compileDates.ts';
import * as files from './days/files.ts';
import { draftDay } from './encounters/dayDraft.ts';
import { writeJson } from './lib/jsonFile.ts';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    'all-unreleased': { type: 'boolean', default: false },
    force: { type: 'boolean', default: false },
    'dry-run': { type: 'boolean', default: false },
  },
});
const today = dailyKey(new Date());
const dates = values['all-unreleased']
  ? files.daySourceDates().filter((d) => d >= V3_FROM && refusal(d, today) === null)
  : positionals;
if (dates.length === 0) {
  console.error('Nothing to draft: give a date, or --all-unreleased.');
  process.exit(1);
}

const ctx = loadCompileContext();
let failed = false;
for (const date of dates) {
  const refused = refusal(date, today);
  const day = refused ? null : files.readDaySourceFile(date);
  if (refused || !day) {
    console.error(`${date}: refused, ${refused}.`);
    failed = true;
    continue;
  }
  if (day.encounters.length > 0 && !day.encountersDraft && !values.force) {
    console.log(`${date}: encounters already reviewed, left alone (--force drafts them again).`);
    continue;
  }
  const { items, problems } = draftDay(ctx, date);
  for (const p of problems) console.error(`${date}: ${p}`);
  if (items.length === 0) {
    failed = true;
    continue;
  }
  if (values['dry-run']) {
    console.log(`${date}:`);
    for (const e of items) console.log(`  ${JSON.stringify(e)}`);
    continue;
  }
  const path = `${DB_PATHS.daySources}/${date}.json`;
  const raw = JSON.parse(readFileSync(path, 'utf8')) as Record<string, unknown>;
  await writeJson(path, { ...raw, encounters: items, encountersDraft: true });
  const who = items.map((e) => `${e.afterPrompt}: ${e.animalId}`).join(', ');
  console.log(
    `${date}: drafted ${items.length} encounters (${who}). Review them in /dev/days.html.`,
  );
  if (problems.length > 0) failed = true;
}
if (failed) process.exit(1);
