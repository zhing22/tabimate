// A compiled prompt's levels (v3 Step 6): rarer is higher. Groups are the
// easy answers; species are ranked by popularity and split into bands
// (config/days.ts AUTO_LEVELS); a species then sits at least one level above
// any of its groups on the same prompt; hand-set levels come next, and the
// hand-picked CR last. Pure and deterministic: equal popularity goes by id.
import { AUTO_LEVELS, MAX_OVERRIDE_LEVEL } from '@/config/days';
import { TOP_LEVEL, type AnswerLevel } from '@/config/levels';
import type { AnimalId, AnimalKind } from './types';

export interface LevelCandidate {
  readonly id: AnimalId;
  readonly kind: AnimalKind;
  /** Higher is better known, compared item by item (e.g. [pageviews, sitelinks]). */
  readonly popularity: readonly number[];
  /** The groups above it that are answers on this prompt too, any order. */
  readonly groups: readonly AnimalId[];
}

export interface LevelInput {
  readonly candidates: readonly LevelCandidate[];
  /** Hand-set levels (1 to MAX_OVERRIDE_LEVEL), applied after the automatic ones. */
  readonly overrides?: Readonly<Record<AnimalId, AnswerLevel>>;
  /** The prompt's top answers. */
  readonly cr: readonly AnimalId[];
}

/** Most popular first; equal popularity by id, so the order never depends on input order. */
export function byPopularity(a: LevelCandidate, b: LevelCandidate): number {
  const n = Math.max(a.popularity.length, b.popularity.length);
  for (let i = 0; i < n; i++) {
    const diff = (b.popularity[i] ?? -Infinity) - (a.popularity[i] ?? -Infinity);
    if (diff !== 0) return Math.sign(diff);
  }
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}

/** The band for the species at this rank (0 = most popular) of `count`. */
export function bandLevel(rank: number, count: number, split = AUTO_LEVELS): AnswerLevel {
  let upTo = 0;
  for (const band of split.bands) {
    upTo += band.share;
    if (rank < count * upTo) return band.level;
  }
  return split.rest;
}

/** Every candidate's level: bands, then specificity, then overrides, then CR. */
export function autoLevels(input: LevelInput, split = AUTO_LEVELS): Map<AnimalId, AnswerLevel> {
  const levels = new Map<AnimalId, AnswerLevel>();
  const species = input.candidates.filter((c) => c.kind === 'species').sort(byPopularity);
  for (const c of input.candidates) if (c.kind === 'group') levels.set(c.id, split.group);
  species.forEach((c, rank) => levels.set(c.id, bandLevel(rank, species.length, split)));
  for (const c of species) {
    const above = Math.max(0, ...c.groups.map((g) => levels.get(g) ?? 0));
    const own = levels.get(c.id) ?? split.rest;
    if (above >= own) levels.set(c.id, Math.min(above + 1, MAX_OVERRIDE_LEVEL) as AnswerLevel);
  }
  for (const [id, level] of Object.entries(input.overrides ?? {})) {
    if (levels.has(id)) levels.set(id, level);
  }
  for (const id of input.cr) if (levels.has(id)) levels.set(id, TOP_LEVEL);
  return levels;
}
