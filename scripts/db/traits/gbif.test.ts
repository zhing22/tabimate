import { describe, expect, it } from 'vitest';
import type { Fetcher } from '../../lib/fetcher';
import { continentsFromCounts, facetCounts, facetUrl, speciesCounts } from './gbif';

const counts = (entries: [string, number][]) => new Map(entries);

describe('GBIF continents', () => {
  it('ignores strays: a continent needs 10 records and 5% of all, or 1,000 records', () => {
    // Tiger: a few escapes and strays elsewhere.
    const tiger = counts([
      ['ASIA', 5269],
      ['SOUTH_AMERICA', 11],
      ['EUROPE', 4],
    ]);
    expect(continentsFromCounts(tiger)).toEqual(['asia']);
    // 9 records are never enough, even as a large share.
    expect(continentsFromCounts(counts([['OCEANIA', 9]]))).toEqual([]);
    // Barn swallow: Africa is only 3% of its records, but 524,704 of them.
    const swallow = counts([
      ['NORTH_AMERICA', 8357517],
      ['EUROPE', 6778848],
      ['AFRICA', 524704],
    ]);
    expect(continentsFromCounts(swallow)).toEqual(['north-america', 'europe', 'africa']);
  });

  it('asks for georeferenced records without issues, and reads the continent facet', () => {
    const url = facetUrl('5219416', ['HUMAN_OBSERVATION']);
    expect(url).toContain('taxon_key=5219416');
    expect(url).toContain('has_coordinate=true');
    expect(url).toContain('has_geospatial_issue=false');
    expect(url).toContain('basis_of_record=HUMAN_OBSERVATION');
    const response = { facets: [{ field: 'CONTINENT', counts: [{ name: 'ASIA', count: 3 }] }] };
    expect(facetCounts(response)).toEqual(new Map([['ASIA', 3]]));
    expect(facetCounts(null)).toEqual(new Map());
  });

  it('counts museum specimens only for a species with few observations (faked GBIF)', async () => {
    const asked: string[] = [];
    const fetcher = (observations: number): Fetcher => ({
      requests: () => asked.length,
      json(url) {
        asked.push(url);
        const n = url.includes('PRESERVED_SPECIMEN') ? observations + 40 : observations;
        return Promise.resolve({
          facets: [{ field: 'CONTINENT', counts: [{ name: 'AFRICA', count: n }] }],
        });
      },
    });
    expect(await speciesCounts(fetcher(500), '1')).toEqual(new Map([['AFRICA', 500]]));
    expect(asked).toHaveLength(1);
    expect(await speciesCounts(fetcher(5), '2')).toEqual(new Map([['AFRICA', 45]]));
    expect(asked).toHaveLength(3);
  });
});
