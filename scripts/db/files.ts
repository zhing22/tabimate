// Reading and writing db/: the generated taxa as gzipped JSON lines (one
// record per line, sorted by id, so builds diff and compress well).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { gunzipSync, gzipSync } from 'node:zlib';
import type { DbRecord } from './types.ts';

export const toJsonl = (records: readonly DbRecord[]): string =>
  records.map((r) => JSON.stringify(r)).join('\n') + '\n';

export const fromJsonl = (text: string): DbRecord[] =>
  text
    .split('\n')
    .filter((line) => line.trim() !== '')
    .map((line) => JSON.parse(line) as DbRecord);

export function writeTaxa(path: string, records: readonly DbRecord[]): number {
  mkdirSync(dirname(path), { recursive: true });
  const bytes = gzipSync(toJsonl(records), { level: 9 });
  writeFileSync(path, bytes);
  return bytes.length;
}

export const readTaxa = (path: string): DbRecord[] =>
  existsSync(path) ? fromJsonl(gunzipSync(readFileSync(path)).toString('utf8')) : [];

export const readJsonOr = <T>(path: string, fallback: T): T =>
  existsSync(path) ? (JSON.parse(readFileSync(path, 'utf8')) as T) : fallback;
