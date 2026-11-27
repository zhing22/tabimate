// The last step of unique.ts: aliases that never point at another record. Pure.
import { nameKey } from './names.ts';
import type { Kept } from './records.ts';

const isSpecies = (k: Kept) => k.rank === 'species';

/** An alias never names another record, and a species alias is never a group's name or alias. */
export function cleanAliases(kept: readonly Kept[]): Kept[] {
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
