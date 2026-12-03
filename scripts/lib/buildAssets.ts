// Pure helpers for the build's asset step (scripts/vite/buildAssets.ts):
// content-hashed atlas names and one version for the data files that must
// come from the same build.
import { createHash } from 'node:crypto';
import { DATA_VERSION_KEY, SPRITE_HASH_LENGTH } from '../../src/config/data.ts';

/** A short content hash (SPRITE_HASH_LENGTH hex digits): changes whenever the bytes do. */
export const contentHash = (bytes: Uint8Array | string): string =>
  createHash('sha256').update(bytes).digest('hex').slice(0, SPRITE_HASH_LENGTH);

/** "bear.png" with hash "abc" -> "bear.abc.png". */
export function hashedName(file: string, hash: string): string {
  const dot = file.lastIndexOf('.');
  return dot < 0 ? `${file}.${hash}` : `${file.slice(0, dot)}.${hash}${file.slice(dot)}`;
}

const HASH_TAIL = String.raw`\.[0-9a-f]{${SPRITE_HASH_LENGTH}}\.png$`;

/** A hashed atlas's file name ends like this. */
export const HASHED_ATLAS = new RegExp(HASH_TAIL);

/** A hashed atlas's URL: the service worker's cache-first rule (vite.config.ts). */
export const HASHED_ATLAS_URL = new RegExp(String.raw`/assets/atlas/[^/?]+${HASH_TAIL}`);

/** One version for a set of files: a hash over all their contents, in order. */
export const setVersion = (contents: readonly string[]): string =>
  contentHash(contents.join('\u0000'));

/** Wraps a file's payload with its set's version (data/versionedData.ts unwraps it). */
export const wrapVersioned = (version: string, data: unknown) => ({
  [DATA_VERSION_KEY]: version,
  data,
});
