import { ENCOUNTERS } from '@/config/encounters';
import { LEVELS, type LevelId } from '@/config/levels';
import type { EncounterResult, RoundResult, RunState } from './types';

/** Points for an answer level: fixed per level in config (0 for a miss). */
export const pointsFor = (level: LevelId): number => LEVELS[level].points;

/** Every round's points added up: the walk's distance, before any multiplier. */
export const baseTotal = (results: readonly RoundResult[]): number =>
  results.reduce((sum, r) => sum + pointsFor(r.match.level), 0);

/**
 * The day multiplier from the encounters: 1 + ENCOUNTERS.step per right answer,
 * at most ENCOUNTERS.maxMultiplier. Exactly 1 without any. Rounded to one decimal,
 * so it reads and multiplies as written (1.2, never 1.2000000000000002).
 */
export const encounterMultiplier = (encounters: readonly EncounterResult[] = []): number => {
  const correct = encounters.filter((e) => e.correct).length;
  const raw = Math.min(ENCOUNTERS.maxMultiplier, 1 + ENCOUNTERS.step * correct);
  return Math.round(raw * 10) / 10;
};

/**
 * A day's total: every round's points, times the encounter multiplier. The
 * multiplier applies to the total only, never to single answers (at most 100
 * each). Rounded to whole points.
 */
export const dayTotal = (
  results: readonly RoundResult[],
  encounters: readonly EncounterResult[] = [],
): number => Math.round(baseTotal(results) * encounterMultiplier(encounters));

/** A finished run's totals, as runFinished reports them. */
export const runTotals = (run: Pick<RunState, 'results' | 'encounterResults'>) => ({
  results: run.results,
  encounterResults: run.encounterResults,
  base: baseTotal(run.results),
  multiplier: encounterMultiplier(run.encounterResults),
  score: dayTotal(run.results, run.encounterResults),
});

/** "Base 540 ×1.2 = 648": how a day's total with encounters won was reached (results, share, history). */
export const multiplierLine = (base: number, multiplier: number, score: number): string =>
  `Base ${base} ×${multiplier.toFixed(1)} = ${score}`;
