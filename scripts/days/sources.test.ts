import { describe, expect, it } from 'vitest';
import { frozenReason } from './frozen';
import { readDaySource, readPromptSource } from './sources';

const promptJson = {
  id: 'lives-in-africa',
  text: 'Name an animal that lives in Africa',
  category: 'place',
  difficulty: 'easy',
  rule: {
    op: 'and',
    filters: [
      { op: 'includes', trait: 'continent', value: 'africa' },
      { op: 'kind', kind: 'species' },
    ],
  },
  levels: { lion: 2 },
};

describe('prompt and day sources', () => {
  it('reads a prompt with its rule checked by the game’s trait readers', () => {
    const p = readPromptSource(promptJson, 'p.json', 'lives-in-africa');
    expect(p.rule.op).toBe('and');
    expect(p).toMatchObject({ include: [], exclude: [], specific: false, levels: { lion: 2 } });
  });

  it('refuses unknown traits and values, list traits used as one value, and a CR level by hand', () => {
    const bad = (rule: unknown) => () => readPromptSource({ ...promptJson, rule }, 'p.json');
    expect(bad({ op: 'includes', trait: 'continent', value: 'atlantis' })).toThrow(/continent/);
    expect(bad({ op: 'equals', trait: 'colour', value: 'red' })).toThrow(/not a known trait/);
    expect(bad({ op: 'equals', trait: 'continent', value: 'africa' })).toThrow(
      /rule.continent must be an arr/,
    );
    expect(bad({ op: 'range', trait: 'legs' })).toThrow(/min, max/);
    expect(() => readPromptSource({ ...promptJson, levels: { lion: 5 } }, 'p.json')).toThrow(
      /levels\.lion/,
    );
    expect(() => readPromptSource(promptJson, 'p.json', 'other-name')).toThrow(/file name/);
  });

  it('reads a day source, whose date must match its file', () => {
    const day = readDaySource(
      { date: '2026-12-02', prompts: [{ promptId: 'mammal', cr: ['okapi'] }] },
      'd.json',
      '2026-12-02',
    );
    expect(day.prompts[0]).toEqual({ promptId: 'mammal', cr: ['okapi'], levels: {} });
    expect(() =>
      readDaySource({ date: '2026-12-03', prompts: [] }, 'd.json', '2026-12-02'),
    ).toThrow(/file name/);
  });

  it("reads a day's encounters and their draft flag; none at first", () => {
    const base = { date: '2026-12-02', prompts: [] };
    expect(readDaySource(base, 'd.json', '2026-12-02')).toMatchObject({
      encounters: [],
      encountersDraft: false,
    });
    const item = {
      afterPrompt: 3,
      animalId: 'okapi',
      question: 'Q?',
      choices: ['a', 'b', 'c', 'd'],
      answerIndex: 1,
      explanation: 'E.',
    };
    const day = readDaySource(
      { ...base, encounters: [item], encountersDraft: true },
      'd.json',
      '2026-12-02',
    );
    expect(day).toMatchObject({ encounters: [item], encountersDraft: true });
    expect(() =>
      readDaySource(
        { ...base, encounters: [{ ...item, answerIndex: 'b' }] },
        'd.json',
        '2026-12-02',
      ),
    ).toThrow(/answerIndex/);
  });
});

describe('frozen days', () => {
  it('refuses a day that is live or recorded, never a future one', () => {
    expect(frozenReason('2026-12-02', '2026-12-02', {})).toMatch(/gone live/);
    expect(frozenReason('2026-12-05', '2026-12-02', { '2026-12-05/day': 'abc' })).toMatch(
      /recorded/,
    );
    expect(frozenReason('2026-12-05', '2026-12-02', {})).toBeNull();
  });
});
