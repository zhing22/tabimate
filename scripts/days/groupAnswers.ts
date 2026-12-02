// Groups as answers to trait rules (v3 Step 6). The database's groups mostly
// lack traits like continent or diet, so a rule alone would never accept
// "antelope" for "lives in Africa". A group counts when enough of the species
// below it that have the rule's data match it (config/days.ts GROUP_ANSWERS).
// Pure.
import { GROUP_ANSWERS } from '../../src/config/days.ts';
import { matchesFilter, type AnimalFilter } from '../../src/core/traits.ts';
import type { Animal, AnimalTraits } from '../../src/core/types.ts';

type Trait = keyof AnimalTraits;
type TraitsOf = {
  readonly [Op in AnimalFilter['op']]: (f: Extract<AnimalFilter, { op: Op }>) => Trait[];
};

const TRAITS_OF: TraitsOf = {
  equals: (f) => [f.trait],
  includes: (f) => [f.trait],
  range: (f) => [f.trait],
  and: (f) => f.filters.flatMap(ruleTraits),
  or: (f) => f.filters.flatMap(ruleTraits),
  not: (f) => ruleTraits(f.filter),
  kind: () => [],
  name: () => [],
  // Membership, not data: a group is under a group (or not) by the tree itself.
  under: () => [],
  ids: () => [],
};

/** The traits a rule reads; a species "has the data" when it has all of them. */
export function ruleTraits(filter: AnimalFilter): Trait[] {
  const of = TRAITS_OF[filter.op] as (f: AnimalFilter) => Trait[];
  return [...new Set(of(filter))];
}

/** Each group's species at any depth, from parent links. */
export function speciesBelow(animals: readonly Animal[]): Map<string, Animal[]> {
  const byId = new Map(animals.map((a) => [a.id, a]));
  const out = new Map<string, Animal[]>();
  for (const a of animals) {
    if (a.kind !== 'species') continue;
    const seen = new Set<string>();
    for (let p = byId.get(a.parent ?? ''); p && !seen.has(p.id); p = byId.get(p.parent ?? '')) {
      seen.add(p.id);
      const list = out.get(p.id);
      if (list) list.push(a);
      else out.set(p.id, [a]);
    }
  }
  return out;
}

/** Groups the rule doesn't match itself but most of their species with the data do. */
export function inferredGroups(
  rule: AnimalFilter,
  groups: readonly Animal[],
  below: ReadonlyMap<string, readonly Animal[]>,
  share = GROUP_ANSWERS,
): Animal[] {
  const traits = ruleTraits(rule);
  if (traits.length === 0 || traits.some((t) => share.notInferred.includes(t))) return [];
  const known = (a: Animal) => traits.every((t) => a.traits?.[t] !== undefined);
  return groups.filter((g) => {
    if (matchesFilter(g, rule)) return false;
    const withData = (below.get(g.id) ?? []).filter(known);
    if (withData.length < share.minKnown) return false;
    return withData.filter((a) => matchesFilter(a, rule)).length >= withData.length * share.share;
  });
}
