// Name shards (v3 Step 6): every animal any compiled day has used, outside the
// catalogue (animals.json), split by a hash of its id (core/shard.ts) into
// public/data/animals/{n}.json, so the Journal and History can show a find from
// another day without the whole database. Only animals in a day can ever be
// found, so those are all the shards need. Each animal's parent is its nearest
// catalogue ancestor: the Journal's sets follow the catalogue's groups. Pure.
import { shardOf } from '../../src/core/shard.ts';
import { ancestorIds, type Db } from './answers.ts';
import { artEntry } from './bundleJson.ts';

type Entry = Readonly<Record<string, unknown>>;

/** What a written bundle says about one animal: its names and its look. */
interface BundleShape {
  readonly prompts: readonly { readonly answers: readonly (Entry & { readonly id: string })[] }[];
  readonly animals: Readonly<Record<string, Entry>>;
  readonly related?: Readonly<Record<string, Entry>>;
}

/** An animal's entry from a bundle, for one the database no longer has (merged away). */
function fromBundle(id: string, bundle: BundleShape, catalogue: ReadonlySet<string>): Entry {
  const answer = bundle.prompts.flatMap((p) => p.answers).find((a) => a.id === id);
  const named = answer ?? bundle.related?.[id] ?? {};
  const parent =
    typeof named.parent === 'string' && catalogue.has(named.parent) ? named.parent : undefined;
  return {
    display: named.display,
    kind: named.kind,
    ...(parent ? { parent } : {}),
    ...bundle.animals[id],
  };
}

function fromDb(
  id: string,
  ids: ReadonlySet<string>,
  db: Db,
  catalogue: ReadonlySet<string>,
): Entry {
  const { animal } = db.get(id)!;
  const parent = ancestorIds(id, db).find((a) => catalogue.has(a));
  return {
    display: animal.display,
    kind: animal.kind,
    ...(parent ? { parent } : {}),
    ...artEntry(id, ids, db),
  };
}

/** Shard number -> its animals by id (sorted), for every animal in the bundles. */
export function buildShards(
  bundles: readonly BundleShape[],
  db: Db,
  catalogue: ReadonlySet<string>,
  count: number,
): Map<number, Record<string, Entry>> {
  const source = new Map<string, BundleShape>();
  for (const b of bundles)
    for (const id of Object.keys(b.animals)) if (!catalogue.has(id)) source.set(id, b);
  const ids = new Set(source.keys());
  const shards = new Map<number, Record<string, Entry>>();
  for (const id of [...ids].sort()) {
    const entry = db.has(id)
      ? fromDb(id, ids, db, catalogue)
      : fromBundle(id, source.get(id)!, catalogue);
    const n = shardOf(id, count);
    const shard = shards.get(n) ?? {};
    shard[id] = entry;
    shards.set(n, shard);
  }
  return shards;
}
