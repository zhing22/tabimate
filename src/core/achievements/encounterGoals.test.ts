import { describe, expect, it } from 'vitest';
import { BEFRIEND_GOAL } from '@/config/collection';
import type { Journal } from '../journal/journal';
import { ANIMALS } from '../matcher/testFixtures';
import { emptyStats, type HistoryEntry } from '../streak';
import { ENCOUNTER_ACHIEVEMENTS } from './encounterGoals';
import type { AchievementContext } from './registry';

const ctx = (over: Partial<AchievementContext> = {}): AchievementContext => ({
  run: { puzzleDate: '2026-12-09', results: [], base: 0, score: 0 },
  history: [],
  journal: {},
  stats: emptyStats(),
  animals: ANIMALS,
  ...over,
});
const day = (correct: number, total: number): HistoryEntry => ({
  key: '2026-12-09',
  score: 0,
  base: 0,
  levels: [1],
  encounters: { correct, total },
});
const befriended = (n: number): Journal =>
  Object.fromEntries(
    Array.from({ length: n }, (_, i) => [
      `b${i}`,
      { animalId: `b${i}`, firstFoundKey: 'k', timesFound: 0, bestLevel: 4, befriended: true },
    ]),
  );
const check = (id: string, c: AchievementContext) =>
  ENCOUNTER_ACHIEVEMENTS.find((a) => a.id === id)!.check(c);

describe('encounter achievements', () => {
  it('unlocks the first win from the history or the journal', () => {
    expect(check('first-befriend', ctx())).toBe(false);
    expect(check('first-befriend', ctx({ history: [day(0, 3)] }))).toBe(false);
    expect(check('first-befriend', ctx({ history: [day(1, 3)] }))).toBe(true);
    expect(check('first-befriend', ctx({ journal: befriended(1) }))).toBe(true);
  });

  it('needs every encounter of one day for the perfect day', () => {
    expect(check('perfect-encounters', ctx({ history: [day(2, 3), day(1, 3)] }))).toBe(false);
    expect(check('perfect-encounters', ctx({ history: [day(3, 3)] }))).toBe(true);
    expect(check('perfect-encounters', ctx({ history: [day(0, 0)] }))).toBe(false);
  });

  it(`counts ${BEFRIEND_GOAL} befriended animals`, () => {
    expect(check(`befriend-${BEFRIEND_GOAL}`, ctx({ journal: befriended(BEFRIEND_GOAL) }))).toBe(
      true,
    );
  });
});
