import { describe, expect, it } from 'vitest';
import { emptySaveData, readSaveData } from './saveData';
import { finishedRun } from './testRuns';

/** A current run as version 6 saved it: bonus fields instead of encounter ones. */
function asV6(run: object, bonus: Record<string, unknown>): Record<string, unknown> {
  const copy: Record<string, unknown> = { ...run, ...bonus };
  for (const key of ['encounterAfter', 'encounterResults', 'encounterEndsAt', 'encounterRestarted'])
    delete copy[key];
  return copy;
}

const v6With = (runs: Record<string, unknown>) =>
  JSON.parse(JSON.stringify({ ...emptySaveData(), version: 6, runs })) as unknown;

describe('the v7 migration (bonus quiz to encounters)', () => {
  it('turns a finished quiz day into encounters after its last prompt', () => {
    const run = finishedRun('2026-11-22');
    const quiz = [
      { answer: true, correct: true, timeMs: 3 },
      { answer: false, correct: false, timeMs: 4 },
      { answer: null, correct: false, timeMs: 10_000 },
    ];
    const v6 = v6With({
      '2026-11-22': asV6(run, { bonusCount: 3, bonusResults: quiz, bonusEndsAt: null }),
    });
    const { data, lossy } = readSaveData(v6);
    expect(lossy).toBe(false);
    expect(data.runs['2026-11-22']).toEqual({
      ...run,
      encounterAfter: [3, 3, 3],
      encounterResults: [
        { choice: 0, correct: true, timeMs: 3, animalId: null },
        { choice: 1, correct: false, timeMs: 4, animalId: null },
        { choice: null, correct: false, timeMs: 10_000, animalId: null },
      ],
    });
  });

  it('keeps a run inside the quiz as one inside an encounter', () => {
    const run = { ...finishedRun('2026-11-22'), status: 'bonus' };
    const v6 = v6With({
      '2026-11-22': asV6(run, { bonusCount: 3, bonusResults: [], bonusEndsAt: 1234 }),
    });
    expect(readSaveData(v6).data.runs['2026-11-22']).toMatchObject({
      status: 'encounter',
      encounterEndsAt: 1234,
      encounterRestarted: false,
    });
  });

  it('gives a day without a quiz no encounters', () => {
    const run = finishedRun('2026-11-21');
    const v6 = v6With({
      '2026-11-21': asV6(run, { bonusCount: 0, bonusResults: [], bonusEndsAt: null }),
    });
    expect(readSaveData(v6)).toEqual({
      data: { ...emptySaveData(), runs: { '2026-11-21': run } },
      lossy: false,
    });
  });
});
