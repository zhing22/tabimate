// Name-prefix shards (v3 Step 7): every database animal's names, normalized as
// the matcher reads them, -> its display name, split by their first letters
// (core/shard.ts namePrefix) into public/data/names/{prefix}.json. When a guess
// matches nothing on a prompt, the game looks it up here to say it is a real
// animal, just not one that fits. A name two animals share goes to the better
// known. Left out: animals a compiled prompt's rule matched but PROMPT_MAX_ANSWERS
// cut, which would be told they don't fit when they do. A file too big
// (`tooBig`, the caller's budget) is split by one more letter, leaving only
// NAME_SPLIT_KEY in it. Pure.
import { byPopularity } from '../../src/core/autoLevels.ts';
import { normalize } from '../../src/core/matcher/normalize.ts';
import { NAME_PREFIX_LENGTH, NAME_SPLIT_KEY, namePrefix } from '../../src/core/shard.ts';
import type { Db } from './answers.ts';

type Shard = Record<string, string>;

/** Every name -> its display, most popular animal first, without the excluded. */
function allNames(db: Db, exclude: ReadonlySet<string>): [name: string, display: string][] {
  const ranked = [...db.values()]
    .filter((d) => !exclude.has(d.animal.id))
    .map((d) => ({ id: d.animal.id, kind: d.animal.kind, popularity: d.popularity, groups: [], d }))
    .sort(byPopularity);
  const seen = new Set<string>();
  const out: [string, string][] = [];
  for (const { d } of ranked) {
    for (const raw of [d.animal.display, ...d.animal.aliases]) {
      const name = normalize(raw);
      if (name === '' || seen.has(name)) continue;
      seen.add(name);
      out.push([name, d.animal.display]);
    }
  }
  return out;
}

function byPrefix(names: readonly [string, string][], length: number): Map<string, Shard> {
  const shards = new Map<string, Shard>();
  for (const [name, display] of names) {
    const prefix = namePrefix(name, length);
    const shard = shards.get(prefix) ?? {};
    shard[name] = display;
    shards.set(prefix, shard);
  }
  return shards;
}

export function buildNameShards(
  db: Db,
  exclude: ReadonlySet<string> = new Set(),
  tooBig: (json: string) => boolean = () => false,
): Map<string, Shard | Record<string, true>> {
  const names = allNames(db, exclude);
  const out = new Map<string, Shard | Record<string, true>>();
  for (const [prefix, shard] of byPrefix(names, NAME_PREFIX_LENGTH)) {
    if (!tooBig(JSON.stringify(shard))) {
      out.set(prefix, shard);
      continue;
    }
    out.set(prefix, { [NAME_SPLIT_KEY]: true });
    const within = names.filter(([name]) => namePrefix(name) === prefix);
    for (const [longer, part] of byPrefix(within, NAME_PREFIX_LENGTH + 1)) out.set(longer, part);
  }
  return new Map([...out].sort(([a], [b]) => (a < b ? -1 : 1)));
}
