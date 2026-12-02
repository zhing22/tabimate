// Which name shard (public/data/animals/{n}.json) holds an animal: a stable
// hash of its id, so the build and the game always agree. Pure.

/** FNV-1a, 32-bit: small, fast and stable across platforms. */
export function hashId(id: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < id.length; i++) {
    hash ^= id.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash;
}

export const shardOf = (id: string, count: number): number => hashId(id) % count;

/** Letters of a normalized name that pick its name-prefix shard (public/data/names/). */
export const NAME_PREFIX_LENGTH = 2;

/**
 * A name-prefix shard too big for its budget is split by one more letter: its
 * file then holds only this key (true), and the names sit in the longer files.
 */
export const NAME_SPLIT_KEY = '$split';

/**
 * The name-prefix shard of a normalized name: its first letters, anything but
 * a-z and 0-9 as "_" ("x ray" -> "x_"), padded with "_" when shorter.
 */
export const namePrefix = (name: string, length = NAME_PREFIX_LENGTH): string =>
  name
    .slice(0, length)
    .padEnd(length, '_')
    .replace(/[^a-z0-9]/g, '_');

/** File names Windows reserves for devices: a prefix like "con" can't be a file. */
const RESERVED_FILE = /^(con|prn|aux|nul|com\d|lpt\d)$/;

/**
 * The file a name-prefix shard is in: the prefix itself, or with "_" after it
 * where Windows reserves the name ("con" -> "con_"; no prefix is 4 long).
 */
export const nameFileKey = (prefix: string): string =>
  RESERVED_FILE.test(prefix) ? `${prefix}_` : prefix;
