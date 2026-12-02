import { describe, expect, it } from 'vitest';
import { BANK } from './index';
import { eq, entry } from './rules';
import { checkedSource, difficultyOf, duplicateId, isSpecific, newPromptJson } from './sources';

describe('the prompt bank (no database)', () => {
  it('has every id once', () => {
    expect(duplicateId(BANK)).toBeNull();
  });

  it.each(
    BANK.flatMap(({ category, entries }) => entries.map((e) => [category, e.id, e] as const)),
  )('%s/%s passes the prompt reader', (category, _, e) => {
    expect(() => checkedSource(e, category)).not.toThrow();
  });

  it('refuses a misspelt trait or a value of the wrong kind before anything is written', () => {
    expect(() => checkedSource(entry('x', 'Name x', eq('colour', 'red')), 'colour')).toThrow(
      /not a known trait/,
    );
    expect(() => checkedSource(entry('x', 'Name x', eq('legs', 'four')), 'body')).toThrow(
      /rule\.legs/,
    );
    expect(
      duplicateId([
        { entries: [entry('a', 'A', eq('tail', true)), entry('a', 'B', eq('tail', true))] },
      ]),
    ).toBe('a');
  });

  it('takes difficulty and specific from the answer count, unless the entry sets a difficulty', () => {
    expect([2500, 500, 20].map(difficultyOf)).toEqual(['easy', 'medium', 'hard']);
    expect([isSpecific(1999), isSpecific(2000)]).toEqual([true, false]);
    const hard = entry('x', 'Name x', eq('tail', true), { difficulty: 'hard' });
    expect(newPromptJson(hard, 'body', 5000)).toMatchObject({
      difficulty: 'hard',
      specific: false,
    });
    expect(newPromptJson(entry('y', 'Name y', eq('tail', true)), 'body', 50)).toMatchObject({
      difficulty: 'hard',
      specific: true,
    });
  });
});
