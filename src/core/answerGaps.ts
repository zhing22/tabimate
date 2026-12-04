// Answers lost to missing data (v4 Step 1): per prompt, the answers players
// get (the compiler's, given), the possible ones (unknown: they pass every
// condition whose data is there) with the traits that would decide them, and
// the answers the game accepts only because data is missing (a `not` over a
// missing trait passes in the game); across prompts, the traits ranked by how
// many possible answers filling them would unlock, by class and popularity
// band. Pure.
import { GAP_BANDS, type GapBand } from '@/config/contentGaps';
import { byPopularity } from './autoLevels';
import { matchesFilter, type AnimalFilter, type Ancestry } from './traits';
import { filterTruth, missingTraits, type TraitName } from './traitTruth';
import type { Animal, AnimalId } from './types';

export interface PossibleAnswer {
  readonly id: AnimalId;
  /** The missing traits that keep it undecided. */
  readonly traits: readonly TraitName[];
}

export interface PromptGaps {
  /** The answers players get: the compiler's, before the cap. */
  readonly answers: number;
  /** Not answers yet: undecided for missing data. */
  readonly possible: readonly PossibleAnswer[];
  /**
   * Answers the game accepts only because data is missing (its rule passes
   * two-valued, but is undecided): worse than a hidden answer, since a wrong
   * one can count.
   */
  readonly byDefault: readonly PossibleAnswer[];
}

export interface GapPrompt {
  readonly rule: AnimalFilter;
  /** The ids the compiler accepts (scripts/days/answers.ts promptIds, no cap). */
  readonly answers: ReadonlySet<AnimalId>;
  readonly exclude?: readonly AnimalId[];
}

export interface GapOptions {
  readonly ancestry?: Ancestry | undefined;
  /** Whether an animal can be an answer at all (a typeable name, a group with art); default all. */
  readonly usable?: ((id: AnimalId) => boolean) | undefined;
}

/** One prompt's answers, possible answers and answers accepted by default. */
export function promptGaps(
  animals: Iterable<Animal>,
  prompt: GapPrompt,
  { ancestry, usable = () => true }: GapOptions = {},
): PromptGaps {
  const exclude = new Set(prompt.exclude ?? []);
  const possible: PossibleAnswer[] = [];
  const byDefault: PossibleAnswer[] = [];
  for (const animal of animals) {
    if (filterTruth(animal, prompt.rule, ancestry) !== 'unknown') continue;
    const entry = () => ({ id: animal.id, traits: missingTraits(animal, prompt.rule, ancestry) });
    if (prompt.answers.has(animal.id)) {
      // An include or an inferred group is an answer by hand or by its species, not by default.
      if (matchesFilter(animal, prompt.rule, ancestry)) byDefault.push(entry());
    } else if (!exclude.has(animal.id) && usable(animal.id)) possible.push(entry());
  }
  return { answers: prompt.answers.size, possible, byDefault };
}

/** How many entries each trait is missing from, most first (ties by name). */
export function traitCounts(entries: readonly PossibleAnswer[]): [TraitName, number][] {
  const counts = new Map<TraitName, number>();
  for (const p of entries) for (const t of p.traits) counts.set(t, (counts.get(t) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
}

/** Each animal's popularity band: its rank over all of them, best known first. */
export function popularityBands(
  animals: Iterable<{ readonly id: AnimalId; readonly popularity: readonly number[] }>,
): Map<AnimalId, GapBand> {
  const ranked = [...animals]
    .map(({ id, popularity }) => ({ id, popularity, kind: 'species' as const, groups: [] }))
    .sort(byPopularity);
  return new Map(ranked.map(({ id }, rank) => [id, GAP_BANDS.find((b) => rank < b.upTo)!.label]));
}

export interface TraitGap {
  readonly trait: TraitName;
  /** Possible answers (prompt and animal pairs) it is missing from. */
  readonly possible: number;
  /** Of those, the ones it alone keeps undecided: filling it settles them. */
  readonly alone: number;
  readonly byClass: ReadonlyMap<string, number>;
  readonly byBand: ReadonlyMap<GapBand, number>;
}

export interface AnimalAbout {
  readonly className: string;
  readonly band: GapBand;
}

type Tally = {
  possible: number;
  alone: number;
  byClass: Map<string, number>;
  byBand: Map<GapBand, number>;
};

const bump = <K>(m: Map<K, number>, k: K) => m.set(k, (m.get(k) ?? 0) + 1);

/** Counts one possible answer against one of its missing traits. */
function tally(
  tallies: Map<TraitName, Tally>,
  trait: TraitName,
  p: PossibleAnswer,
  about: AnimalAbout,
) {
  let t = tallies.get(trait);
  if (!t)
    tallies.set(trait, (t = { possible: 0, alone: 0, byClass: new Map(), byBand: new Map() }));
  t.possible++;
  if (p.traits.length === 1) t.alone++;
  bump(t.byClass, about.className);
  bump(t.byBand, about.band);
}

/** Every trait any prompt is missing, by the possible answers it would unlock, most first. */
export function rankTraitGaps(
  prompts: Iterable<PromptGaps>,
  about: (id: AnimalId) => AnimalAbout,
): TraitGap[] {
  const tallies = new Map<TraitName, Tally>();
  for (const prompt of prompts) {
    for (const p of prompt.possible) {
      const of = about(p.id);
      for (const trait of p.traits) tally(tallies, trait, p, of);
    }
  }
  return [...tallies]
    .map(([trait, t]) => ({ trait, ...t }))
    .sort((a, b) => b.possible - a.possible || (a.trait < b.trait ? -1 : 1));
}
