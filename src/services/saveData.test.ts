import { describe, expect, it } from 'vitest';
import {
  emptySaveData,
  isFromNewerVersion,
  migrate,
  parseSaveData,
  readSaveData,
  SCHEMA_VERSION,
  type Migration,
} from './saveData';
import { emptyStats } from '@/core/streak';
import { finishedRun, playingRun } from './testRuns';

// A made-up history of shapes, to test the migration chain itself:
// v1 had `best`, v2 renamed it to `bestScore`, v3 added `seen`.
const chain: Record<number, Migration> = {
  1: ({ best, ...rest }) => ({ ...rest, bestScore: best }),
  2: (data) => ({ ...data, seen: [] }),
};

describe('migrate', () => {
  it('upgrades one version at a time to the target', () => {
    expect(migrate({ version: 1, best: 9 }, chain, 3)).toEqual({
      version: 3,
      bestScore: 9,
      seen: [],
    });
    expect(migrate({ version: 2, bestScore: 4 }, chain, 3)).toEqual({
      version: 3,
      bestScore: 4,
      seen: [],
    });
  });

  it('leaves current data alone', () => {
    expect(migrate({ version: 3, x: 1 }, chain, 3)).toEqual({ version: 3, x: 1 });
  });

  it.each<[string, unknown]>([
    ['not an object', 'hello'],
    ['no version', { runs: {} }],
    ['a missing step', { version: 0 }],
    ['a newer version', { version: 4 }],
  ])('gives up on %s', (_name, raw) => {
    expect(migrate(raw, chain, 3)).toBeNull();
  });
});

describe('parseSaveData', () => {
  it('reads back what was saved', () => {
    const data = {
      ...emptySaveData(),
      runs: { '2026-11-07': finishedRun('2026-11-07') },
      stats: {
        streak: 1,
        bestStreak: 1,
        lastPlayedKey: '2026-11-07',
        history: [
          {
            key: '2026-11-07',
            score: 25,
            base: 25,
            levels: [2, 0, 0],
            animalIds: ['platypus', null, null],
          },
        ],
        freezes: 1,
        frozenKeys: ['2026-11-05'],
      },
    };
    expect(parseSaveData(JSON.parse(JSON.stringify(data)))).toEqual(data);
  });

  it.each<[string, unknown]>([
    ['nothing saved', null],
    ['garbage', 'x'],
    ['a newer build', { version: SCHEMA_VERSION + 1, runs: {} }],
  ])('starts fresh from %s', (_name, raw) => {
    expect(parseSaveData(raw)).toEqual(emptySaveData());
  });

  it('drops a bad run but keeps the good ones and the stats', () => {
    const good = playingRun('2026-11-08');
    const raw = {
      version: SCHEMA_VERSION,
      runs: {
        '2026-11-07': { ...finishedRun('2026-11-07'), status: 'won' },
        '2026-11-08': good,
        '2026-11-09': playingRun('2026-11-01'), // filed under the wrong date
      },
      stats: { streak: 2, bestStreak: 2, lastPlayedKey: '2026-11-06', history: [] },
    };
    const data = parseSaveData(raw);
    expect(data.runs).toEqual({ '2026-11-08': good });
    expect(data.stats.streak).toBe(2);
  });

  it('keeps the good history entries when one is bad', () => {
    const good = (key: string) => ({ key, score: 25, base: 25, levels: [2, 0, 0] });
    const raw = {
      version: SCHEMA_VERSION,
      runs: {},
      stats: {
        streak: 3,
        bestStreak: 5,
        lastPlayedKey: '2026-11-09',
        history: [good('2026-11-08'), { key: 'yesterday', score: 'lots' }, good('2026-11-09')],
      },
    };
    const { data, lossy } = readSaveData(raw);
    expect(lossy).toBe(true);
    expect(data.stats).toEqual({
      streak: 3,
      bestStreak: 5,
      lastPlayedKey: '2026-11-09',
      history: [good('2026-11-08'), good('2026-11-09')],
      freezes: 0,
      frozenKeys: [],
    });
  });

  it('keeps history and best streak when the streak fields are broken', () => {
    const entry = { key: '2026-11-07', score: 10, base: 10, levels: [1] };
    const raw = {
      version: SCHEMA_VERSION,
      runs: {},
      stats: { streak: -1, bestStreak: 4, lastPlayedKey: '2026-11-07', history: [entry] },
    };
    expect(parseSaveData(raw).stats).toEqual({
      streak: 0,
      bestStreak: 4,
      lastPlayedKey: null,
      history: [entry],
      freezes: 0,
      frozenKeys: [],
    });
  });

  it('keeps one history entry per day', () => {
    const raw = {
      version: SCHEMA_VERSION,
      stats: {
        streak: 1,
        bestStreak: 1,
        lastPlayedKey: '2026-11-07',
        history: [
          { key: '2026-11-07', score: 10, base: 10, levels: [1] },
          { key: '2026-11-07', score: 99, base: 99, levels: [5] },
        ],
      },
    };
    expect(parseSaveData(raw).stats.history).toEqual([
      { key: '2026-11-07', score: 10, base: 10, levels: [1] },
    ]);
  });

  it('upgrades old saves through the migrations it is given', () => {
    const v0 = { version: 0, runs: {}, stats: { streak: 4, best: 6, last: null, history: [] } };
    const toV1: Record<number, Migration> = {
      0: ({ stats, ...rest }) => {
        const { best, last, ...kept } = stats as Record<string, unknown>;
        return { ...rest, stats: { ...kept, bestStreak: best, lastPlayedKey: last } };
      },
    };
    expect(parseSaveData(v0, toV1, 1).stats).toEqual({
      streak: 4,
      bestStreak: 6,
      lastPlayedKey: null,
      history: [],
      freezes: 0,
      frozenKeys: [],
    });
  });
});

describe('isFromNewerVersion', () => {
  it('spots data from a newer build only', () => {
    expect(isFromNewerVersion({ version: SCHEMA_VERSION + 1 })).toBe(true);
    expect(isFromNewerVersion({ version: SCHEMA_VERSION })).toBe(false);
    expect(isFromNewerVersion(null)).toBe(false);
  });
});

describe('readSaveData: lossy', () => {
  it.each<[string, unknown, boolean]>([
    ['nothing saved', null, false],
    [
      'a clean save',
      { ...emptySaveData(), runs: { '2026-11-07': finishedRun('2026-11-07') } },
      false,
    ],
    ['a save without stats yet', { version: SCHEMA_VERSION, runs: {} }, false],
    ['text that was not JSON', '{not json', true],
    ['no version', { runs: {} }, true],
    ['a bad run', { version: SCHEMA_VERSION, runs: { '2026-11-07': { status: 'won' } } }, true],
    ['runs of the wrong type', { version: SCHEMA_VERSION, runs: [] }, true],
    ['stats of the wrong type', { version: SCHEMA_VERSION, stats: 'x' }, true],
  ])('%s -> %s', (_name, raw, lossy) => {
    expect(readSaveData(raw).lossy).toBe(lossy);
  });
});

describe('the real migrations', () => {
  it('upgrades a v1 save (tiers) to levels without losing anything', () => {
    const run = finishedRun('2026-11-07');
    const v1Run = {
      ...run,
      results: run.results.map(({ match: { level, ...match }, ...r }) => ({
        ...r,
        match: { ...match, tier: level },
      })),
    };
    const history = [{ key: '2026-11-07', score: 25, levels: [2, 0, 0] }];
    const v1 = {
      version: 1,
      runs: { '2026-11-07': v1Run },
      stats: {
        streak: 1,
        bestStreak: 1,
        lastPlayedKey: '2026-11-07',
        history: history.map(({ levels, ...e }) => ({ ...e, tiers: levels })),
      },
    };
    expect(readSaveData(JSON.parse(JSON.stringify(v1)))).toEqual({
      data: {
        version: SCHEMA_VERSION,
        runs: { '2026-11-07': run },
        stats: {
          streak: 1,
          bestStreak: 1,
          lastPlayedKey: '2026-11-07',
          // v4 names each day's animals, from the run still saved.
          history: history.map((e) => ({
            ...e,
            base: e.score,
            animalIds: ['platypus', null, null],
          })),
          freezes: 0,
          frozenKeys: [],
        },
        journal: { platypus: PLATYPUS_FOUND },
        achievements: [],
        seenTips: [],
      },
      lossy: false,
    });
  });

  it('upgrades a v5 save: no tip seen yet; a bad tip list is dropped, and says so', () => {
    const v5 = { ...emptySaveData(), version: 5 } as Record<string, unknown>;
    delete v5['seenTips'];
    expect(readSaveData(v5)).toEqual({ data: emptySaveData(), lossy: false });
    const seen = { ...emptySaveData(), seenTips: ['conservation-badges', 7] };
    expect(readSaveData(seen)).toEqual({
      data: { ...emptySaveData(), seenTips: ['conservation-badges'] },
      lossy: true,
    });
  });

  it('upgrades a v2 save, back-filling the journal from its finished runs only', () => {
    const v2 = {
      version: 2,
      runs: { '2026-11-07': finishedRun('2026-11-07'), '2026-11-08': playingRun('2026-11-08') },
      stats: { streak: 1, bestStreak: 1, lastPlayedKey: '2026-11-07', history: [] },
    };
    const { data, lossy } = readSaveData(JSON.parse(JSON.stringify(v2)));
    expect(lossy).toBe(false);
    expect(data.journal).toEqual({ platypus: PLATYPUS_FOUND });
    expect(data.achievements).toEqual([]);
  });

  it('keeps good journal entries and achievements, dropping bad ones (lossy)', () => {
    const v3 = {
      version: 3,
      runs: {},
      journal: { platypus: PLATYPUS_FOUND, tiger: { animalId: 'lion', timesFound: 1 } },
      achievements: [
        { id: 'streak-3', unlockedKey: '2026-11-07' },
        { id: 'streak-3', unlockedKey: '2026-11-08' },
        { id: 'x' },
      ],
    };
    const { data, lossy } = readSaveData(v3);
    expect(lossy).toBe(true);
    expect(data.journal).toEqual({ platypus: PLATYPUS_FOUND });
    expect(data.achievements).toEqual([{ id: 'streak-3', unlockedKey: '2026-11-07' }]);
  });
});

const PLATYPUS_FOUND = {
  animalId: 'platypus',
  firstFoundKey: '2026-11-07',
  timesFound: 1,
  bestLevel: 2,
};

describe('the v4 migration', () => {
  it('names the animals of days whose finished run is still saved, and starts with no freezes', () => {
    const v3 = {
      version: 3,
      runs: { '2026-11-07': finishedRun('2026-11-07') },
      stats: {
        streak: 2,
        bestStreak: 2,
        lastPlayedKey: '2026-11-07',
        history: [
          { key: '2026-11-01', score: 10, levels: [1] },
          { key: '2026-11-07', score: 25, levels: [2, 0, 0] },
        ],
      },
      journal: {},
      achievements: [],
    };
    const { data, lossy } = readSaveData(JSON.parse(JSON.stringify(v3)));
    expect(lossy).toBe(false);
    expect(data.stats.history).toEqual([
      { key: '2026-11-01', score: 10, base: 10, levels: [1] }, // its run is gone: levels only
      {
        key: '2026-11-07',
        score: 25,
        base: 25,
        levels: [2, 0, 0],
        animalIds: ['platypus', null, null],
      },
    ]);
    expect(data.stats).toMatchObject({ freezes: 0, frozenKeys: [] });
  });

  it('drops a history entry whose animals do not match its levels (lossy)', () => {
    const raw = {
      version: SCHEMA_VERSION,
      runs: {},
      stats: {
        streak: 0,
        bestStreak: 0,
        lastPlayedKey: null,
        history: [{ key: '2026-11-01', score: 10, base: 10, levels: [1], animalIds: ['a', 'b'] }],
        freezes: 5,
        frozenKeys: [],
      },
    };
    const { data, lossy } = readSaveData(raw);
    expect(lossy).toBe(true);
    expect(data.stats.history).toEqual([]);
    expect(data.stats.freezes).toBe(1); // capped at STREAK_FREEZE.maxHeld
  });
});

/** A run as saved before v5: no bonus fields (nor the encounter fields that replaced them). */
function withoutBonus(run: object): Record<string, unknown> {
  const copy: Record<string, unknown> = { ...run };
  for (const key of ['encounterAfter', 'encounterResults', 'encounterEndsAt', 'encounterRestarted'])
    delete copy[key];
  return copy;
}

describe('the v5 migration', () => {
  it('gives runs an empty bonus and history entries a base equal to their score', () => {
    const run = finishedRun('2026-11-07');
    const v4Run = withoutBonus(run);
    const v4 = {
      version: 4,
      runs: { '2026-11-07': v4Run },
      stats: {
        streak: 1,
        bestStreak: 1,
        lastPlayedKey: '2026-11-07',
        history: [{ key: '2026-11-07', score: 25, levels: [2, 0, 0] }],
        freezes: 0,
        frozenKeys: [],
      },
      journal: {},
      achievements: [],
    };
    const { data, lossy } = readSaveData(JSON.parse(JSON.stringify(v4)));
    expect(lossy).toBe(false);
    expect(data.runs['2026-11-07']).toEqual(run);
    expect(data.stats.history[0]).toMatchObject({ score: 25, base: 25 });
  });

  it('keeps the runs a v2 save back-fills its journal from (they have no bonus fields yet)', () => {
    const run = finishedRun('2026-11-07');
    const old = withoutBonus(run);
    const v2 = { version: 2, runs: { '2026-11-07': old }, stats: emptyStats() };
    const { data } = readSaveData(JSON.parse(JSON.stringify(v2)));
    expect(Object.keys(data.journal)).toEqual(['platypus']);
    expect(data.runs['2026-11-07']).toEqual(run);
  });
});
