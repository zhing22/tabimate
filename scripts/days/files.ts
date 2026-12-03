// Reading and writing the day files (v3 Step 6): prompt sources, day sources,
// compiled bundles and name shards. The compiler's pure parts never touch disk.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { DB_PATHS } from '../../src/config/db.ts';
import { nameFileKey } from '../../src/core/shard.ts';
import { readJsonOr } from '../db/files.ts';
import { readArchetypeFile, type ArchetypeFile } from './archetypeMap.ts';
import { readDaySource, readPromptSource, type DaySource, type PromptSource } from './sources.ts';

const readJson = (path: string): unknown => JSON.parse(readFileSync(path, 'utf8'));
const jsonFiles = (dir: string) =>
  existsSync(dir)
    ? readdirSync(dir)
        .filter((f) => f.endsWith('.json'))
        .sort()
    : [];
const stem = (file: string) => file.replace(/\.json$/, '');

export function readPromptSources(dir = DB_PATHS.prompts): Map<string, PromptSource> {
  return new Map(
    jsonFiles(dir).map((f) => {
      const prompt = readPromptSource(readJson(`${dir}/${f}`), `${dir}/${f}`, stem(f));
      return [prompt.id, prompt];
    }),
  );
}

/** Dates with a day source (puzzles-src/{date}.json), sorted. */
export const daySourceDates = (dir = DB_PATHS.daySources): string[] => jsonFiles(dir).map(stem);

export const readDaySourceFile = (date: string, dir = DB_PATHS.daySources): DaySource =>
  readDaySource(readJson(`${dir}/${date}.json`), `${dir}/${date}.json`, date);

/** The catalogue's ids (animals.json): the hand-curated animals. */
export const catalogueIds = (): Set<string> =>
  new Set((readJson(DB_PATHS.animals) as { id: string }[]).map((a) => a.id));

export const readPalettes = () => readJson(DB_PATHS.palettes) as Record<string, unknown>;

/** Every compiled bundle on disk, by date. */
export function readBundles(dir = DB_PATHS.days): Map<string, unknown> {
  return new Map(jsonFiles(dir).map((f) => [stem(f), readJson(`${dir}/${f}`)]));
}

/** Writes a bundle (compact: it is generated) and returns its size, raw and gzipped, in bytes. */
export function writeBundle(date: string, bundle: unknown, dir = DB_PATHS.days) {
  mkdirSync(dir, { recursive: true });
  const text = `${JSON.stringify(bundle)}\n`;
  writeFileSync(`${dir}/${date}.json`, text);
  return { raw: Buffer.byteLength(text), gzip: gzipSync(text).length };
}

/** Replaces every shard file with these. */
export function writeShards(shards: ReadonlyMap<number, unknown>, dir = DB_PATHS.shards): void {
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  for (const [n, animals] of shards)
    writeFileSync(`${dir}/${n}.json`, `${JSON.stringify(animals)}\n`);
}

/** Replaces every name-prefix shard with these (public/data/names/{prefix}.json). */
export function writeNameShards(
  shards: ReadonlyMap<string, unknown>,
  dir = DB_PATHS.names,
): { files: number; bytes: number } {
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  let bytes = 0;
  for (const [prefix, names] of shards) {
    const text = `${JSON.stringify(names)}\n`;
    // A prefix Windows reserves ("con") gets a safe file name, as the game asks for it.
    writeFileSync(`${dir}/${nameFileKey(prefix)}.json`, text);
    bytes += Buffer.byteLength(text);
  }
  return { files: shards.size, bytes };
}

/** db/archetypes.json (v3 Step 10), checked against the sheets and palettes that exist. */
export function readArchetypes(): ArchetypeFile {
  const sheets = new Set(readJsonOr<string[]>(DB_PATHS.spriteManifest, []));
  const palettes = new Set(Object.keys(readJsonOr<object>(DB_PATHS.palettes, {})));
  return readArchetypeFile(readJsonOr<unknown>(DB_PATHS.archetypes, {}), sheets, palettes);
}
