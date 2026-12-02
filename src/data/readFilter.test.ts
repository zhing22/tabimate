import { describe, expect, it } from 'vitest';
import { createJsonReader } from './jsonReader';
import { readFilter } from './readFilter';

const read = (rule: unknown) => readFilter(createJsonReader('p.json'), rule, 'rule');

describe('readFilter: membership rules (v3 Step 8)', () => {
  it("reads 'under' with a group id, and 'ids' with a list of ids", () => {
    expect(read({ op: 'under', group: 'rodent' })).toEqual({ op: 'under', group: 'rodent' });
    expect(read({ op: 'ids', ids: ['cat', 'domestic-dog'] })).toEqual({
      op: 'ids',
      ids: ['cat', 'domestic-dog'],
    });
    const nested = {
      op: 'and',
      filters: [
        { op: 'under', group: 'bird' },
        { op: 'ids', ids: ['kiwi'] },
      ],
    };
    expect(read(nested)).toEqual(nested);
  });

  it.each<[string, unknown, RegExp]>([
    ['a missing group', { op: 'under' }, /rule\.group must be a non-empty string/],
    [
      'a group that is no id',
      { op: 'under', group: 'Rodent!' },
      /rule\.group must be lowercase-with-dashes/,
    ],
    ['no ids', { op: 'ids', ids: [] }, /rule\.ids must list at least one animal/],
    ['ids that are no list', { op: 'ids', ids: 'cat' }, /rule\.ids must be an array/],
    [
      'a bad id in the list',
      { op: 'ids', ids: ['cat', 'Domestic Dog'] },
      /rule\.ids\[1\] must be lowercase-with-dashes/,
    ],
    ['an unknown op', { op: 'below', group: 'cat' }, /rule\.op must be one of/],
  ])('refuses %s', (_, rule, problem) => {
    expect(() => read(rule)).toThrow(problem);
  });
});
