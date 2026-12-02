import { describe, expect, it } from 'vitest';
import type { LevelId } from '@/config/levels';
import type { RoundResult } from './types';
import { ENCOUNTERS } from '@/config/encounters';
import { baseTotal, dayTotal, multiplierLine, pointsFor, runTotals } from './scoring';

const result = (level: LevelId): RoundResult =>
  level === 0
    ? { promptId: 'p', timeMs: 1, match: { level, animalId: null, strategy: null, input: '' } }
    : { promptId: 'p', timeMs: 1, match: { level, animalId: 'a', strategy: 'exact', input: 'a' } };

describe('pointsFor', () => {
  it.each([
    [0, 0],
    [1, 10],
    [2, 25],
    [3, 50],
    [4, 85],
    [5, 100],
  ] as const)('level %i is worth %i', (level, points) => {
    expect(pointsFor(level)).toBe(points);
  });
});

describe('dayTotal', () => {
  it('adds up every round', () => {
    expect(dayTotal([result(5), result(2), result(0)])).toBe(125);
    expect(dayTotal([])).toBe(0);
  });

  it('applies the encounter multiplier to the total only, rounded', () => {
    const won = (...correct: boolean[]) =>
      correct.map((c) => ({ choice: c ? 0 : 1, correct: c, timeMs: 1, animalId: null }));
    expect(dayTotal([result(5), result(2)], won(true, true, false))).toBe(150); // 125 x 1.2
    expect(dayTotal([result(1), result(2)], won(true))).toBe(39); // 35 x 1.1 = 38.5
  });
});

describe('baseTotal and runTotals', () => {
  const answers = [result(5), result(4), result(0)]; // 100 + 85 + 0
  const won = (...correct: boolean[]) =>
    correct.map((c) => ({ choice: c ? 0 : 1, correct: c, timeMs: 1, animalId: null }));

  it('adds the answers alone, whatever the encounters did', () => {
    expect(baseTotal(answers)).toBe(185);
    expect(baseTotal([])).toBe(0);
  });

  it('reports no encounters won as ×1, the base and the score alike', () => {
    expect(runTotals({ results: answers, encounterResults: [] })).toEqual({
      results: answers,
      encounterResults: [],
      base: 185,
      multiplier: 1,
      score: 185,
    });
  });

  it('reports every answer right at the cap', () => {
    const allRight = won(...ENCOUNTERS.after.map(() => true));
    expect(runTotals({ results: answers, encounterResults: allRight })).toMatchObject({
      base: 185,
      multiplier: ENCOUNTERS.maxMultiplier,
      score: Math.round(185 * ENCOUNTERS.maxMultiplier),
    });
    // More right answers than the cap allows still stop there.
    const many = won(...Array<boolean>(ENCOUNTERS.after.length + 2).fill(true));
    expect(runTotals({ results: answers, encounterResults: many }).multiplier).toBe(
      ENCOUNTERS.maxMultiplier,
    );
  });
});

describe('multiplierLine', () => {
  it('writes the line the results and the share text show', () => {
    expect(multiplierLine(540, 1.2, 648)).toBe('Base 540 ×1.2 = 648');
    expect(multiplierLine(540, 1, 540)).toBe('Base 540 ×1.0 = 540');
  });
});
