import { describe, expect, it } from 'vitest';
import {
  ancestors,
  ancestorsNearestFirst,
  contains,
  excludedTaxa,
  speciesCounts,
} from './ancestry';

// Q1 > Q2 > Q3 (species), Q2 > Q4 (species); Q5 and Q6 point at each other (a loop).
const parents = new Map([
  ['Q2', ['Q1']],
  ['Q3', ['Q2']],
  ['Q4', ['Q2', 'Q5']],
  ['Q5', ['Q6']],
  ['Q6', ['Q5']],
]);

describe('ancestry', () => {
  it('finds every ancestor through several parents, surviving a loop', () => {
    expect([...ancestors('Q4', parents)].sort()).toEqual(['Q1', 'Q2', 'Q5', 'Q6']);
    expect(contains('Q1', 'Q3', parents)).toBe(true);
    expect(contains('Q3', 'Q1', parents)).toBe(false);
  });

  it('counts the species each group holds', () => {
    const counts = speciesCounts(['Q3', 'Q4'], new Set(['Q1', 'Q2', 'Q5']), parents);
    expect(Object.fromEntries(counts)).toEqual({ Q1: 2, Q2: 2, Q5: 1 });
  });
});

describe('ancestorsNearestFirst', () => {
  it('lists parents before grandparents, and survives a loop', () => {
    expect(ancestorsNearestFirst('Q4', parents)).toEqual(['Q2', 'Q5', 'Q1', 'Q6']);
    expect(ancestorsNearestFirst('Q1', parents)).toEqual([]);
  });
});

describe('excludedTaxa', () => {
  it('takes an excluded taxon and everything below it, nothing else', () => {
    const rows = ['Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q6'].map((qid) => ({ qid }));
    expect([...excludedTaxa(rows, parents, ['Q2'])].sort()).toEqual(['Q2', 'Q3', 'Q4']);
    expect([...excludedTaxa(rows, parents, [])]).toEqual([]);
  });
});
