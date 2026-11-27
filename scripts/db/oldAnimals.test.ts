import { describe, expect, it } from 'vitest';
import type { Fetcher } from '../lib/fetcher';
import { loadOldAnimals, wikiTitle } from './oldAnimals';
import type { SparqlClient } from './wikidata';

describe('wikiTitle', () => {
  it('reads the title from an English Wikipedia link, or none', () => {
    expect(wikiTitle('https://en.wikipedia.org/wiki/Snow_leopard')).toBe('Snow leopard');
    expect(wikiTitle('https://en.wikipedia.org/wiki/R%C3%BCppell%27s_fox')).toBe("Rüppell's fox");
    expect(wikiTitle('https://de.wikipedia.org/wiki/Luchs')).toBeNull();
    expect(wikiTitle(undefined)).toBeNull();
  });
});

describe('loadOldAnimals (faked Wikipedia and Wikidata)', () => {
  it("gives each animal its article's item and that item's scientific name", async () => {
    const fetcher: Fetcher = {
      requests: () => 1,
      json: () =>
        Promise.resolve({
          query: { pages: { '1': { title: 'Lion', pageprops: { wikibase_item: 'Q140' } } } },
        }),
    };
    const v = (value: string) => ({ value });
    const client: SparqlClient = {
      requests: () => 1,
      select: () =>
        Promise.resolve([
          { item: v('http://www.wikidata.org/entity/Q140'), name: v('Panthera leo') },
        ]),
    };
    const olds = await loadOldAnimals(
      [
        {
          id: 'lion',
          display: 'Lion',
          kind: 'species',
          wiki: 'https://en.wikipedia.org/wiki/Lion',
        },
        { id: 'whale', display: 'Whale', kind: 'group' },
      ],
      fetcher,
      client,
    );
    expect(olds).toEqual([
      { id: 'lion', display: 'Lion', kind: 'species', qid: 'Q140', scientific: 'Panthera leo' },
      { id: 'whale', display: 'Whale', kind: 'group', qid: null, scientific: null },
    ]);
  });
});
