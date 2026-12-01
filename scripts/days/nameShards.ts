// Name-prefix shards (v3 Step 7): every database animal's names, normalized as
// the matcher reads them, -> its display name, split by their first letters
// (core/shard.ts namePrefix) into public/data/names/{prefix}.json. When a guess
// matches nothing on a prompt, the game looks it up here to say it is a real
// animal, just not one that fits. A name two animals share goes to the better known. Pure.
import { byPopularity } from '../../src/core/autoLevels.ts';
import { normalize } from '../../src/core/matcher/normalize.ts';
import { namePrefix } from '../../src/core/shard.ts';
import type { Db } from './answers.ts';

export function buildNameShards(db: Db): Map<string, Record<string, string>> {
  const ranked = [...db.values()]
    .map((d) => ({ id: d.animal.id, kind: d.animal.kind, popularity: d.popularity, groups: [], d }))
    .sort(byPopularity);
  const shards = new Map<string, Record<string, string>>();
  for (const { d } of ranked) {
    for (const raw of [d.animal.display, ...d.animal.aliases]) {
      const name = normalize(raw);
      if (name === '') continue;
      const prefix = namePrefix(name);
      const shard = shards.get(prefix) ?? {};
      shard[name] ??= d.animal.display;
      shards.set(prefix, shard);
    }
  }
  return new Map([...shards].sort(([a], [b]) => (a < b ? -1 : 1)));
}
