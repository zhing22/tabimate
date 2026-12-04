// Answers lost to missing data (v4 Step 1): per prompt, the answers its rule
// finds (true), the possible ones (unknown: they pass every condition whose
// data is there) with the traits that would decide them, and across prompts
// the traits ranked by how many possible answers filling them would unlock,
// split by class and popularity band. Pure.
import { GAP_BANDS, type GapBand } from '@/config/contentGaps';
import { byPopularity } from './autoLevels';
import type { AnimalFilter, Ancestry } from './traits';
import { filterTruth, missingTraits, type TraitName } from './traitTruth';
import type { Animal, AnimalId } from './types';

export interface PossibleAnswer {
  readonly id: AnimalId;
  /** The missing traits that keep it undecided. */
  readonly traits: readonly TraitName[];
}

export interface PromptGaps {
  readonly answers: number;
  readonly possible: readonly PossibleAnswer[];
}

export interface GapRule {
  readonly rule: AnimalFilter;
  readonly include?: readonly AnimalId[];
  readonly exclude?: readonly AnimalId[];
}

/** One prompt: its rule's answers plus include, minus exclude; the unknowns are possible answers. */
export function promptGaps(
  animals: Iterable<Animal>,
  prompt: GapRule,
  ancestry?: Ancestry,
): PromptGaps {
  const include = new Set(prompt.include ?? []);
  const exclude = new Set(prompt.exclude ?? []);
  let answers = 0;
  const possible: PossibleAnswer[] = [];
  for (const animal of animals) {
    if (exclude.has(animal.id)) continue;
    const truth = include.has(animal.id) ? 'true' : filterTruth(animal, prompt.rule, ancestry);
    if (truth === 'true') answers++;
    else if (truth === 'unknown')
      possible.push({ id: animal.id, traits: missingTraits(animal, prompt.rule, ancestry) });
  }
  return { answers, possible };
}

/** How many possible answers each trait is missing from, most first (ties by name). */
export function traitCounts(possible: readonly PossibleAnswer[]): [TraitName, number][] {
  const counts = new Map<TraitName, number>();
  for (const p of possible) for (const t of p.traits) counts.set(t, (counts.get(t) ?? 0) + 1);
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

const bump = <K>(m: Map<K, number>, k: K) => m.set(k, (m.get(k) ?? 0) + 1);

/** Every trait any prompt is missing, by the possible answers it would unlock, most first. */
export function rankTraitGaps(
  prompts: Iterable<PromptGaps>,
  about: (id: AnimalId) => AnimalAbout,
): TraitGap[] {
  type Tally = {
    possible: number;
    alone: number;
    byClass: Map<string, number>;
    byBand: Map<GapBand, number>;
  };
  const tallies = new Map<TraitName, Tally>();
  for (const prompt of prompts) {
    for (const p of prompt.possible) {
      const { className, band } = about(p.id);
      for (const trait of p.traits) {
        let t = tallies.get(trait);
        if (!t)
          tallies.set(
            trait,
            (t = { possible: 0, alone: 0, byClass: new Map(), byBand: new Map() }),
          );
        t.possible++;
        if (p.traits.length === 1) t.alone++;
        bump(t.byClass, className);
        bump(t.byBand, band);
      }
    }
  }
  return [...tallies]
    .map(([trait, t]) => ({ trait, ...t }))
    .sort((a, b) => b.possible - a.possible || (a.trait < b.trait ? -1 : 1));
}
