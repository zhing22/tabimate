// Every display name once across the database, and no species alias that is a
// group's name (CLAUDE.md: a family name is never a species alias). Pure.
//  1. Species sharing a name (Wikidata keeps old combinations as their own
//     items): the one with an English Wikipedia article wins, then the most
//     sitelinks, then the older QID; the rest are dropped.
//  2. A group whose only species shares its name (a genus of one species,
//     "Aardvark") is dropped, the tree walking through it; of two nested
//     groups sharing a name, the inner one is dropped.
//  3. Any other clash: the most popular keeps the name, whatever its kind; the
//     others take their next free common name, else add their scientific name.
//  4. Aliases: never another record's display name, and for species, never a
//     group's name or alias.
import { contains, speciesCounts, type Parents } from './ancestry.ts';
import { nameKey } from './names.ts';
import { comparePopularity } from './popularity.ts';
import type { Kept } from './records.ts';

export interface Dropped {
  readonly qid: string;
  readonly display: string;
  readonly scientific: string | null;
  readonly reason:
    'duplicate species' | 'group named like its only species' | 'group inside a group of its name';
  /** The record that kept the name. */
  readonly keptBy: string;
}

const isSpecies = (k: Kept) => k.rank === 'species';
const hasArticle = (k: Kept) => (k.row.enwiki === null ? 1 : 0);
const speciesFirst = (a: Kept, b: Kept) =>
  hasArticle(a) - hasArticle(b) || comparePopularity(a.popularity, b.popularity);

const byDisplay = (kept: readonly Kept[]) => {
  const out = new Map<string, Kept[]>();
  for (const k of kept) {
    const key = nameKey(k.naming.display);
    out.set(key, [...(out.get(key) ?? []), k]);
  }
  return out;
};

/** Steps 1 and 2: who keeps each shared name, and who is dropped. */
function dropClashes(kept: readonly Kept[], parents: Parents) {
  const dropped: Dropped[] = [];
  const drop = (k: Kept, reason: Dropped['reason'], by: Kept) =>
    dropped.push({
      qid: k.row.qid,
      display: k.naming.display,
      scientific: k.row.scientific,
      reason,
      keptBy: by.row.qid,
    });
  const clashes = [...byDisplay(kept).values()].filter((same) => same.length > 1);
  const clashGroups = new Set(
    clashes
      .flat()
      .filter((k) => !isSpecies(k))
      .map((k) => k.row.qid),
  );
  const species = kept.filter(isSpecies).map((k) => k.row.qid);
  const inside = speciesCounts(species, clashGroups, parents);
  for (const same of clashes) {
    const species = same.filter(isSpecies).sort(speciesFirst);
    for (const extra of species.slice(1)) drop(extra, 'duplicate species', species[0]!);
    const winner = species[0];
    const groups = same.filter((k) => !isSpecies(k));
    for (const group of groups) {
      // A group of one species named like it (a genus of one, "Aardvark") folds
      // into it; of two nested groups of one name, the broader keeps it.
      const only =
        winner !== undefined &&
        inside.get(group.row.qid) === 1 &&
        contains(group.row.qid, winner.row.qid, parents);
      const outer = groups.find((g) => g !== group && contains(g.row.qid, group.row.qid, parents));
      if (only) drop(group, 'group named like its only species', winner);
      else if (outer) drop(group, 'group inside a group of its name', outer);
    }
  }
  const gone = new Set(dropped.map((d) => d.qid));
  return { kept: kept.filter((k) => !gone.has(k.row.qid)), dropped };
}

/**
 * Step 3: of the taxa still sharing a name, a group holding one of the others
 * keeps it (a species labelled with its own group's name is a mislabel: one
 * snake labelled "Snake"), else the most popular (Shark is Selachimorpha, not
 * the moth also labelled "Shark"). Each other takes its next common name
 * nobody shows, else adds its scientific name.
 */
function disambiguate(kept: readonly Kept[], parents: Parents): Kept[] {
  const taken = new Set(kept.map((k) => nameKey(k.naming.display)));
  const renamed = new Map<string, Kept['naming']>();
  for (const same of byDisplay(kept).values()) {
    if (same.length < 2) continue;
    const holds = (k: Kept) =>
      !isSpecies(k) && same.some((o) => o !== k && contains(k.row.qid, o.row.qid, parents));
    const order = [...same].sort(
      (a, b) =>
        Number(holds(b)) - Number(holds(a)) || comparePopularity(a.popularity, b.popularity),
    );
    for (const k of order.slice(1)) {
      const scientific = k.row.scientific === null ? null : nameKey(k.row.scientific);
      const alternative = k.naming.aliases.find(
        (a) => nameKey(a) !== scientific && !taken.has(nameKey(a)),
      );
      let display = alternative ?? `${k.naming.display} (${k.row.scientific ?? k.rank})`;
      if (taken.has(nameKey(display))) display = `${display} ${k.row.qid}`;
      taken.add(nameKey(display));
      renamed.set(k.row.qid, {
        ...k.naming,
        display,
        aliases: k.naming.aliases.filter((a) => a !== alternative),
      });
    }
  }
  return kept.map((k) => {
    const naming = renamed.get(k.row.qid);
    return naming === undefined ? k : { ...k, naming };
  });
}

/** Step 4: aliases that never point at another record. */
function cleanAliases(kept: readonly Kept[]): Kept[] {
  const displays = new Map(kept.map((k) => [nameKey(k.naming.display), k.row.qid]));
  const groupNames = new Set(
    kept
      .filter((k) => !isSpecies(k))
      .flatMap((k) => [k.naming.display, ...k.naming.aliases].map(nameKey)),
  );
  return kept.map((k) => {
    const aliases = k.naming.aliases.filter((alias) => {
      const key = nameKey(alias);
      const owner = displays.get(key);
      if (owner !== undefined && owner !== k.row.qid) return false;
      return !(isSpecies(k) && groupNames.has(key));
    });
    return aliases.length === k.naming.aliases.length
      ? k
      : { ...k, naming: { ...k.naming, aliases } };
  });
}

export function uniqueNames(
  kept: readonly Kept[],
  parents: Parents,
): { readonly kept: Kept[]; readonly dropped: Dropped[] } {
  const clashes = dropClashes(kept, parents);
  return { kept: cleanAliases(disambiguate(clashes.kept, parents)), dropped: clashes.dropped };
}
