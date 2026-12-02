// Compiling days to disk (v3 Step 6, shared since Step 8 by the command line,
// scripts/compile-day.ts, and the day editor's dev API): each date's bundle,
// then the name shards and name-prefix files every compiled day feeds.
import { existsSync, readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { DB_PATHS } from '../../src/config/db.ts';
import { ANIMAL_SHARD_COUNT, DAY_BUNDLE_WARN_GZIP_KB, V3_FROM } from '../../src/config/days.ts';
import { BUNDLE_BUDGET } from '../../src/config/performance.ts';
import { dailyKey } from '../../src/core/date.ts';
import type { ReleasedRecord } from '../lib/released.ts';
import { indexDb, type Db, type DbIndex } from './answers.ts';
import { compileDay, cutIds } from './compile.ts';
import { loadDbAnimals } from './dbAnimals.ts';
import * as files from './files.ts';
import { frozenReason } from './frozen.ts';
import { buildNameShards } from './nameShards.ts';
import { buildShards } from './shards.ts';

/** The database, loaded once: a compile reads the prompts and day sources fresh. */
export interface CompileContext {
  readonly db: Db;
  readonly index: DbIndex;
  readonly notes: readonly string[];
  readonly refused: number;
}

export function loadCompileContext(): CompileContext {
  const { animals: db, problems, notes } = loadDbAnimals();
  return { db, index: indexDb(db), notes, refused: problems.length };
}

export interface CompileLog {
  info(line: string): void;
  error(line: string): void;
}

const kb = (bytes: number) => `${Math.round(bytes / 1024)} KB`;
const released = (): ReleasedRecord =>
  existsSync(DB_PATHS.released)
    ? (JSON.parse(readFileSync(DB_PATHS.released, 'utf8')) as ReleasedRecord)
    : {};

/** Why a date can't be compiled now, or null. */
export function refusal(date: string, today = dailyKey(new Date())): string | null {
  if (date < V3_FROM) return `${date} is before V3_FROM (${V3_FROM})`;
  return frozenReason(date, today, released());
}

/** Compiles one date to disk; false (and why, in the log) if it wasn't written. */
export function compileDate(
  ctx: CompileContext,
  date: string,
  log: CompileLog,
  verbose = false,
): boolean {
  const day = files.readDaySourceFile(date);
  const prompts = files.readPromptSources();
  const { bundle, problems, warnings } = compileDay({
    day,
    prompts,
    db: ctx.db,
    catalogue: files.catalogueIds(),
    palettes: files.readPalettes(),
    index: ctx.index,
  });
  if (problems.length > 0) {
    log.error(`${date}: not written, ${problems.length} problem(s):`);
    for (const p of problems) log.error(`  - ${p}`);
    return false;
  }
  const size = files.writeBundle(date, bundle);
  const answers = bundle.prompts.map((p) => p.answers.length).join(' + ');
  log.info(`${date}: ${answers} answers, ${kb(size.raw)} (${kb(size.gzip)} gzipped)`);
  if (size.gzip > DAY_BUNDLE_WARN_GZIP_KB * 1024) {
    log.info(
      `  warning: over ${DAY_BUNDLE_WARN_GZIP_KB} KB gzipped; narrower prompts or PROMPT_MAX_ANSWERS make it smaller`,
    );
  }
  log.info(`  ${warnings.length} note(s)${verbose ? ':' : ' (--verbose lists them)'}`);
  if (verbose) for (const w of warnings) log.info(`  - ${w}`);
  return true;
}

/**
 * The name shards from every compiled bundle, and the name-prefix files: every
 * database name but those a compiled day's prompt fits and its cap cut; a file
 * over BUNDLE_BUDGET.namesShardKb gzipped is split by one more letter.
 */
export function rebuildShardsAndNames(ctx: CompileContext, log: CompileLog): void {
  const compiled = files.readBundles();
  const bundles = [...compiled.values()] as Parameters<typeof buildShards>[0];
  const shards = buildShards(bundles, ctx.db, files.catalogueIds(), ANIMAL_SHARD_COUNT);
  files.writeShards(shards);
  const sharded = [...shards.values()].reduce((n, s) => n + Object.keys(s).length, 0);
  log.info(`Shards: ${sharded} animals from ${bundles.length} day(s) in ${shards.size} files.`);
  const prompts = files.readPromptSources();
  const cut = new Set(
    files
      .daySourceDates()
      .filter((d) => compiled.has(d))
      .flatMap((d) => [...cutIds(files.readDaySourceFile(d), prompts, ctx.index)]),
  );
  const tooBig = (json: string) => gzipSync(json).length > BUNDLE_BUDGET.namesShardKb * 1024;
  const names = files.writeNameShards(buildNameShards(ctx.db, cut, tooBig));
  log.info(
    `Names: ${names.files} prefix files, ${kb(names.bytes)}; ${cut.size} capped animals left out.`,
  );
}
