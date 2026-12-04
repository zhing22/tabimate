// A prompt rule evaluated three-valued (v4 Step 1): true, false, or unknown
// when a trait the rule needs is missing. The game (traits.ts matchesFilter)
// is two-valued: a trait test on missing data fails, so an unknown is
// usually rejected, but under a `not` it passes (not(legs is 0) holds for an
// animal with no legs data). This tells them apart, so the gap report can
// count both the answers missing data hides and those it lets in by default
// (answerGaps.ts), and name the trait to fill.
//
// Kleene logic: `and` is false if any part is false, else unknown if any part
// is; `or` is true if any part is true, else unknown if any part is; `not`
// keeps unknown unknown. Name, kind, ids and under rules are never unknown.
import { matchesFilter, type AnimalFilter, type Ancestry } from './traits';
import type { Animal, AnimalTraits } from './types';

export type Truth = 'true' | 'false' | 'unknown';
export type TraitName = keyof AnimalTraits;

type Op = AnimalFilter['op'];
type FilterOf<O extends Op> = Extract<AnimalFilter, { op: O }>;
type Rule<O extends Op> = (animal: Animal, filter: FilterOf<O>, ancestry?: Ancestry) => Truth;

const known = (b: boolean): Truth => (b ? 'true' : 'false');

/**
 * Traits that only exist under a condition: when the condition is known not
 * to hold, a missing value is a known "doesn't have it", not a gap (a blue
 * source for an animal whose colours are known and have no blue; see
 * traitResolve.ts dropInapplicable).
 */
const APPLIES_ONLY: Partial<
  Record<
    TraitName,
    { readonly needs: TraitName; readonly notApplicable: (t: AnimalTraits) => boolean }
  >
> = {
  blueSource: {
    needs: 'colours',
    notApplicable: (t) => t.colours !== undefined && !t.colours.includes('blue'),
  },
};

/** A trait rule: unknown when the animal has no value for the trait (and could have one). */
const onTrait: Rule<'equals' | 'includes' | 'range'> = (animal, filter, ancestry) => {
  const traits = animal.traits ?? {};
  if (traits[filter.trait] !== undefined || APPLIES_ONLY[filter.trait]?.notApplicable(traits))
    return known(matchesFilter(animal, filter, ancestry));
  return 'unknown';
};

/** The traits an unknown trait rule waits on: the trait, and what decides whether it applies. */
function waitsOn(animal: Animal, trait: TraitName): TraitName[] {
  const needs = APPLIES_ONLY[trait]?.needs;
  return needs && animal.traits?.[needs] === undefined ? [trait, needs] : [trait];
}

/** A rule the animal itself always settles. */
const settled: Rule<'kind' | 'under' | 'ids' | 'name'> = (animal, filter, ancestry) =>
  known(matchesFilter(animal, filter, ancestry));

/** Every op's three-valued rule: adding an op means adding an entry here. */
const RULES: { readonly [O in Op]: Rule<O> } = {
  equals: (a, f, an) => onTrait(a, f, an),
  includes: (a, f, an) => onTrait(a, f, an),
  range: (a, f, an) => onTrait(a, f, an),
  kind: (a, f, an) => settled(a, f, an),
  under: (a, f, an) => settled(a, f, an),
  ids: (a, f, an) => settled(a, f, an),
  name: (a, f, an) => settled(a, f, an),
  and: (animal, filter, ancestry) => {
    let unknown = false;
    for (const f of filter.filters) {
      const t = filterTruth(animal, f, ancestry);
      if (t === 'false') return 'false';
      if (t === 'unknown') unknown = true;
    }
    return unknown ? 'unknown' : 'true';
  },
  or: (animal, filter, ancestry) => {
    let unknown = false;
    for (const f of filter.filters) {
      const t = filterTruth(animal, f, ancestry);
      if (t === 'true') return 'true';
      if (t === 'unknown') unknown = true;
    }
    return unknown ? 'unknown' : 'false';
  },
  not: (animal, filter, ancestry) => {
    const t = filterTruth(animal, filter.filter, ancestry);
    return t === 'unknown' ? t : known(t === 'false');
  },
};

/** Whether the animal passes the rule: true, false, or unknown for missing data. */
export function filterTruth(animal: Animal, filter: AnimalFilter, ancestry?: Ancestry): Truth {
  return (RULES[filter.op] as Rule<Op>)(animal, filter, ancestry);
}

/**
 * The missing traits that keep an unknown result unknown: the traits of every
 * unknown part (a part already deciding the result, a false in `and` or a
 * true in `or`, leaves nothing missing). Sorted, no repeats; empty unless the
 * result is unknown.
 */
export function missingTraits(
  animal: Animal,
  filter: AnimalFilter,
  ancestry?: Ancestry,
): TraitName[] {
  const out = new Set<TraitName>();
  const walk = (f: AnimalFilter) => {
    if (filterTruth(animal, f, ancestry) !== 'unknown') return;
    if (f.op === 'equals' || f.op === 'includes' || f.op === 'range')
      for (const t of waitsOn(animal, f.trait)) out.add(t);
    else if (f.op === 'and' || f.op === 'or') f.filters.forEach(walk);
    else if (f.op === 'not') walk(f.filter);
  };
  walk(filter);
  return [...out].sort();
}
