import { describe, expect, it } from 'vitest';
import type { Fetcher } from '../lib/fetcher';
import {
  comparePopularity,
  fetchPageviews,
  pageviewRange,
  pageviewUrl,
  sumViews,
} from './popularity';

describe('comparePopularity', () => {
  it('ranks pageviews first, then sitelinks, then the older item', () => {
    const list = [
      { qid: 'Q9', sitelinks: 300 },
      { qid: 'Q5', sitelinks: 10, pageviews: 50 },
      { qid: 'Q7', sitelinks: 300 },
      { qid: 'Q6', sitelinks: 10, pageviews: 900 },
    ];
    expect([...list].sort(comparePopularity).map((p) => p.qid)).toEqual(['Q6', 'Q5', 'Q7', 'Q9']);
  });
});

describe('pageviews', () => {
  it('asks for the last 12 whole months, and sums what comes back', () => {
    expect(pageviewRange(new Date(Date.UTC(2026, 10, 27)))).toEqual({
      start: '20251101',
      end: '20261031',
    });
    expect(pageviewUrl('Snow leopard', { start: 'a', end: 'b' })).toMatch(
      /\/Snow_leopard\/monthly\/a\/b$/,
    );
    expect(sumViews({ items: [{ views: 5 }, { views: 7 }, {}] })).toBe(12);
    expect(sumViews(null)).toBe(0);
  });

  it('fetches each title once through the fetcher (faked: no network)', async () => {
    const asked: string[] = [];
    const fetcher: Fetcher = {
      requests: () => asked.length,
      json(url) {
        asked.push(url);
        return Promise.resolve(url.includes('/Lion/') ? { items: [{ views: 40 }] } : null);
      },
    };
    const views = await fetchPageviews(fetcher, ['Lion', 'Tiger'], new Date(), () => {});
    expect(Object.fromEntries(views)).toEqual({ Lion: 40, Tiger: 0 });
    expect(asked).toHaveLength(2);
  });
});
