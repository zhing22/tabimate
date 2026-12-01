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
 * The name-prefix shard of a normalized name: its first letters, anything but
 * a-z and 0-9 as "_" ("x ray" -> "x_"), padded with "_" when shorter.
 */
export const namePrefix = (name: string): string =>
  name
    .slice(0, NAME_PREFIX_LENGTH)
    .padEnd(NAME_PREFIX_LENGTH, '_')
    .replace(/[^a-z0-9]/g, '_');
