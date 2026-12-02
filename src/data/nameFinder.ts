// The name finder (core/nameFinder.ts, v3 Step 7): looks a guess up in the
// name-prefix shards, public/data/names/{prefix}.json (written by npm run
// puzzles:compile: every database name, normalized -> display), each loaded
// on first need and kept.
import { normalize } from '@/core/matcher/normalize';
import type { NameFinder } from '@/core/nameFinder';
import { NAME_PREFIX_LENGTH, NAME_SPLIT_KEY, nameFileKey, namePrefix } from '@/core/shard';
import { MISSING, type JsonLoader } from './jsonLoader';

export const nameShardFile = (prefix: string): string => `data/names/${nameFileKey(prefix)}.json`;

export function createNameFinder(loader: JsonLoader): NameFinder {
  const shards = new Map<string, Promise<Readonly<Record<string, unknown>> | null>>();
  const shard = (prefix: string) => {
    let names = shards.get(prefix);
    if (!names) {
      names = loader
        .load(nameShardFile(prefix))
        .then((json) =>
          json === MISSING || typeof json !== 'object' || json === null
            ? null
            : (json as Record<string, unknown>),
        )
        .catch(() => {
          shards.delete(prefix); // offline: ask again next time
          return null;
        });
      shards.set(prefix, names);
    }
    return names;
  };
  return async (guess) => {
    const name = normalize(guess);
    if (name === '') return null;
    let names = await shard(namePrefix(name));
    // A big prefix is split by one more letter (scripts/days/nameShards.ts).
    if (names?.[NAME_SPLIT_KEY] === true)
      names = await shard(namePrefix(name, NAME_PREFIX_LENGTH + 1));
    const display = names?.[name];
    return typeof display === 'string' ? display : null;
  };
}
