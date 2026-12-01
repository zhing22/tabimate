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
