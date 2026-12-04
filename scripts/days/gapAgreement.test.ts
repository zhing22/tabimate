// The gap report counts the answers players get: the compiler's (v4 Step 1).
import { describe, expect, it } from 'vitest';
import { promptGaps } from '../../src/core/answerGaps.ts';
import type { AnimalFilter } from '../../src/core/traits.ts';
import { indexDb, promptIds, unusable } from './answers.ts';
import { fixtureDb, prompt } from './fixtureDb.ts';

const index = indexDb(fixtureDb().animals);
const usable = (id: string) => unusable(id, index.db) === null;

const gapsFor = (p: ReturnType<typeof prompt>) => {
  const { ids } = promptIds(p, { promptId: p.id, cr: [], levels: {} }, index, Infinity);
  const gaps = promptGaps(
    index.all,
    { rule: p.rule, answers: ids, exclude: p.exclude },
    { ancestry: index.ancestry, usable },
  );
  return { ids, gaps };
};

const africa: AnimalFilter = { op: 'includes', trait: 'continent', value: 'africa' };
const prompts = [
  prompt('africa', africa), // its inferred group (antelope) has no continent of its own
  prompt('africa-edited', africa, { include: ['tiger'], exclude: ['impala'] }),
  prompt('not-africa', { op: 'not', filter: africa }),
  prompt('cats', { op: 'under', group: 'big-cat' }),
];

describe('the gap report and the compiler', () => {
  it('agree on every fixture prompt’s answers, and possible answers are never answers', () => {
    for (const p of prompts) {
      const { ids, gaps } = gapsFor(p);
      expect(gaps.answers, p.id).toBe(ids.size);
      for (const maybe of gaps.possible) {
        expect(ids.has(maybe.id), `${p.id}: ${maybe.id}`).toBe(false);
        expect(usable(maybe.id)).toBe(true);
        expect(p.exclude).not.toContain(maybe.id);
      }
    }
  });

  it('counts the inferred group as an answer, not a possible one', () => {
    const { ids, gaps } = gapsFor(prompts[0]!);
    expect(ids.has('antelope')).toBe(true);
    expect(gaps.possible.map((p) => p.id)).not.toContain('antelope');
  });

  it('names what a not lets in for missing data: accepted by default', () => {
    const { ids, gaps } = gapsFor(prompts[2]!);
    expect(gaps.byDefault.length).toBeGreaterThan(0); // the fixture's groups have no continent
    for (const p of gaps.byDefault) expect(ids.has(p.id)).toBe(true);
    expect(gaps.byDefault.every((p) => p.traits.includes('continent'))).toBe(true);
  });
});
