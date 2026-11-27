// Popularity: Wikidata sitelinks (how many Wikipedias have an article), refined
// by 12 months of English Wikipedia pageviews where --pageviews fetched them.
import { PAGEVIEWS } from '../../src/config/db.ts';
import type { Fetcher } from '../lib/fetcher.ts';

export interface Popularity {
  readonly qid: string;
  readonly sitelinks: number;
  readonly pageviews?: number;
}

const qidNumber = (qid: string) => Number(qid.slice(1));

/**
 * Negative when a is more popular. Pageviews first: only the most-linked taxa
 * have them, so a taxon with pageviews is never behind one without. Then
 * sitelinks, then the older item, so the order never depends on input order.
 */
export function comparePopularity(a: Popularity, b: Popularity): number {
  return (
    (b.pageviews ?? -1) - (a.pageviews ?? -1) ||
    b.sitelinks - a.sitelinks ||
    qidNumber(a.qid) - qidNumber(b.qid)
  );
}

const pad = (n: number) => String(n).padStart(2, '0');

/** The last PAGEVIEWS.months whole months before `now`, as the API's YYYYMMDD start and end. */
export function pageviewRange(
  now: Date,
  months = PAGEVIEWS.months,
): { start: string; end: string } {
  const year = now.getUTCFullYear();
  const month = now.getUTCMonth();
  const start = new Date(Date.UTC(year, month - months, 1));
  const end = new Date(Date.UTC(year, month, 0));
  const day = (d: Date) => `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}`;
  return { start: day(start), end: day(end) };
}

export const pageviewUrl = (title: string, range: { start: string; end: string }): string =>
  `${PAGEVIEWS.api}/${encodeURIComponent(title.replace(/ /g, '_'))}/monthly/${range.start}/${range.end}`;

interface PageviewResponse {
  items?: { views?: number }[];
}

/** The sum of a pageviews response; 0 for an article with none (a 404). */
export const sumViews = (response: unknown): number =>
  ((response as PageviewResponse | null)?.items ?? []).reduce((t, i) => t + (i.views ?? 0), 0);

/**
 * Pageviews for some English Wikipedia titles, at most PAGEVIEWS.parallel
 * requests at a time; the fetcher caches each on disk.
 */
export async function fetchPageviews(
  fetcher: Fetcher,
  titles: readonly string[],
  now: Date,
  log: (line: string) => void = console.log,
): Promise<Map<string, number>> {
  const range = pageviewRange(now);
  const out = new Map<string, number>();
  let next = 0;
  const worker = async () => {
    while (next < titles.length) {
      const title = titles[next++]!;
      out.set(title, sumViews(await fetcher.json(pageviewUrl(title, range))));
      if (out.size % 1000 === 0) log(`  pageviews: ${out.size}/${titles.length}`);
    }
  };
  await Promise.all(Array.from({ length: PAGEVIEWS.parallel }, worker));
  return out;
}
