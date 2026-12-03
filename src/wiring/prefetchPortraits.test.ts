import { describe, expect, it, vi } from 'vitest';
import { ANIMALS } from '@/core/matcher/testFixtures';
import type { Journal } from '@/core/journal/journal';
import { prefetchRecentFinds, recentFinds } from './prefetchPortraits';

const entry = (animalId: string, firstFoundKey: string) => ({
  animalId,
  firstFoundKey,
  timesFound: 1,
  bestLevel: 1 as const,
});
const journal: Journal = {
  tiger: entry('tiger', '2026-12-01'),
  platypus: entry('platypus', '2026-12-03'),
  'red-fox': entry('red-fox', '2026-11-20'),
};

describe('prefetching recent finds', () => {
  it('takes the most recent finds first', () => {
    expect(recentFinds(journal, 2)).toEqual(['platypus', 'tiger']);
  });

  it('makes their portraits one at a time, each in idle time', async () => {
    const portraits = vi.fn(() => Promise.resolve(null));
    const idle: (() => void)[] = [];
    prefetchRecentFinds(portraits, ANIMALS, journal, (work) => idle.push(work));
    expect(portraits).not.toHaveBeenCalled(); // nothing until the page is idle
    for (let i = 0; i < 3; i++) {
      idle.shift()!();
      await Promise.resolve();
      await Promise.resolve();
    }
    expect(portraits.mock.calls.map((c) => (c as unknown[])[0])).toEqual(
      ['platypus', 'tiger', 'red-fox'].map((id) => ANIMALS.get(id)),
    );
  });
});
