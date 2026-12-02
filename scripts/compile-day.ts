// npm run puzzles:compile [-- <date> | --all-unreleased] [--verbose] (v3 Step 6)
//
// Compiles each day source (puzzles-src/{date}.json, prompts from db/prompts/)
// against the built database into public/data/days/{date}.json, which the game
// plays from V3_FROM on, then rebuilds the name shards (public/data/animals/).
// A released day is never rewritten: live (today or earlier in SGT) or
// recorded in scripts/released-puzzles.json. Nothing is written for a day with
// problems; the exit code is 1 if any day had one.
import { existsSync, readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { gzipSync } from 'node:zlib';
import { DB_PATHS } from '../src/config/db.ts';
import { ANIMAL_SHARD_COUNT, DAY_BUNDLE_WARN_GZIP_KB, V3_FROM } from '../src/config/days.ts';
import { BUNDLE_BUDGET } from '../src/config/performance.ts';
import { dailyKey } from '../src/core/date.ts';
import { indexDb } from './days/answers.ts';
import { compileDay, cutIds } from './days/compile.ts';
import { loadDbAnimals } from './days/dbAnimals.ts';
import * as files from './days/files.ts';
import { frozenReason } from './days/frozen.ts';
import { buildNameShards } from './days/nameShards.ts';
import { buildShards } from './days/shards.ts';
import type { ReleasedRecord } from './lib/released.ts';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    'all-unreleased': { type: 'boolean', default: false },
    verbose: { type: 'boolean', default: false },
  },
});
const today = dailyKey(new Date());
const record = (
  existsSync(DB_PATHS.released) ? JSON.parse(readFileSync(DB_PATHS.released, 'utf8')) : {}
) as ReleasedRecord;
const dates = values['all-unreleased']
  ? files.daySourceDates().filter((d) => d >= V3_FROM && frozenReason(d, today, record) === null)
  : positionals;
// --all-unreleased with nothing new still rebuilds the shards and names below.
if (dates.length === 0 && !values['all-unreleased']) {
  console.error('Nothing to compile: give a date, or --all-unreleased.');
  process.exit(1);
}

const { animals: db, problems: dbProblems, notes } = loadDbAnimals();
if (dbProblems.length > 0)
  console.warn(`${dbProblems.length} database animals refused by the reader (left out).`);
if (values.verbose) for (const note of notes) console.log(`  db: ${note}`);
const index = indexDb(db);
const prompts = files.readPromptSources();
const catalogue = files.catalogueIds();
const palettes = files.readPalettes();
const kb = (bytes: number) => `${Math.round(bytes / 1024)} KB`;

let failed = false;
for (const date of dates) {
  const frozen =
    date < V3_FROM ? `${date} is before V3_FROM (${V3_FROM})` : frozenReason(date, today, record);
  if (frozen) {
    console.error(`${date}: refused, ${frozen}. Change a future day instead.`);
    failed = true;
    continue;
  }
  const day = files.readDaySourceFile(date);
  if (day.draft) {
    // Planned drafts wait for a person; asked for by date, a draft is an error.
    const why = `${date}: not compiled, a draft: check its prompts and CRs, then remove "draft".`;
    if (values['all-unreleased']) console.log(why);
    else {
      console.error(why);
      failed = true;
    }
    continue;
  }
  const { bundle, problems, warnings } = compileDay({
    day,
    prompts,
    db,
    catalogue,
    palettes,
    index,
  });
  if (problems.length > 0) {
    console.error(`${date}: not written, ${problems.length} problem(s):`);
    for (const p of problems) console.error(`  - ${p}`);
    failed = true;
    continue;
  }
  const size = files.writeBundle(date, bundle);
  const answers = bundle.prompts.map((p) => p.answers.length).join(' + ');
  console.log(
    `${date}: ${answers} answers, ${Object.keys(bundle.animals).length} animals, ${kb(size.raw)} (${kb(size.gzip)} gzipped)`,
  );
  if (size.gzip > DAY_BUNDLE_WARN_GZIP_KB * 1024) {
    console.warn(
      `  warning: over ${DAY_BUNDLE_WARN_GZIP_KB} KB gzipped; narrower prompts or PROMPT_MAX_ANSWERS make it smaller`,
    );
  }
  console.log(`  ${warnings.length} note(s)${values.verbose ? ':' : ' (--verbose lists them)'}`);
  if (values.verbose) for (const w of warnings) console.log(`  - ${w}`);
}

const bundles = [...files.readBundles().values()] as Parameters<typeof buildShards>[0];
const shards = buildShards(bundles, db, catalogue, ANIMAL_SHARD_COUNT);
files.writeShards(shards);
const sharded = [...shards.values()].reduce((n, s) => n + Object.keys(s).length, 0);
console.log(`Shards: ${sharded} animals from ${bundles.length} day(s) in ${shards.size} files.`);
// Every database name, for "is an animal, but not one that fits this prompt",
// except those a compiled day's prompt fits but its cap cut; a file over
// BUNDLE_BUDGET.namesShardKb gzipped is split by one more letter.
const compiled = files.readBundles();
const cut = new Set(
  files
    .daySourceDates()
    .filter((d) => compiled.has(d))
    .flatMap((d) => [...cutIds(files.readDaySourceFile(d), prompts, index)]),
);
const tooBig = (json: string) => gzipSync(json).length > BUNDLE_BUDGET.namesShardKb * 1024;
const names = files.writeNameShards(buildNameShards(db, cut, tooBig));
console.log(
  `Names: ${names.files} prefix files, ${kb(names.bytes)}; ${cut.size} capped animals left out.`,
);
if (failed) process.exit(1);
