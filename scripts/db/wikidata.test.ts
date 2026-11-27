import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { iucnOf, readTaxonRow } from './queries';
import { QueryTimeout, createSparqlClient } from './wikidata';

const dirs: string[] = [];
const cacheDir = () => {
  const dir = mkdtempSync(join(tmpdir(), 'tabimate-db-'));
  dirs.push(dir);
  return dir;
};
afterEach(() => {
  for (const d of dirs.splice(0)) rmSync(d, { recursive: true, force: true });
});

const ok = (bindings: unknown[]) =>
  new Response(JSON.stringify({ results: { bindings } }), { status: 200 });
const noSleep = () => Promise.resolve();

describe('createSparqlClient (no network: fetch is faked)', () => {
  it('caches answers by query, so a second ask never fetches', async () => {
    const fetch = vi.fn(() => Promise.resolve(ok([{ x: { value: '1' } }])));
    const client = createSparqlClient({ cacheDir: cacheDir(), fetch, sleep: noSleep });
    expect(await client.select('SELECT 1')).toEqual([{ x: { value: '1' } }]);
    expect(await client.select('SELECT 1')).toEqual([{ x: { value: '1' } }]);
    expect(fetch).toHaveBeenCalledTimes(1);
    const init = (fetch.mock.calls[0] as unknown as [string, RequestInit])[1];
    expect((init.headers as Record<string, string>)['User-Agent']).toMatch(/^Tabimate/);
  });

  it('retries a busy service with backoff, then succeeds', async () => {
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(new Response('busy', { status: 429 }))
      .mockResolvedValueOnce(ok([]));
    const sleep = vi.fn(noSleep);
    const client = createSparqlClient({ cacheDir: cacheDir(), fetch, sleep });
    expect(await client.select('SELECT 2')).toEqual([]);
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(sleep).toHaveBeenCalled();
  });

  it('caches a timeout and throws QueryTimeout, without retrying it', async () => {
    const fetch = vi.fn(() =>
      Promise.resolve(new Response('java.util.concurrent.TimeoutException', { status: 500 })),
    );
    const client = createSparqlClient({ cacheDir: cacheDir(), fetch, sleep: noSleep });
    await expect(client.select('SELECT 3')).rejects.toBeInstanceOf(QueryTimeout);
    await expect(client.select('SELECT 3')).rejects.toBeInstanceOf(QueryTimeout);
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('reads a 200 cut off mid-stream as a timeout', async () => {
    const fetch = vi.fn(() => Promise.resolve(new Response('{"results":{"bind', { status: 200 })));
    const client = createSparqlClient({ cacheDir: cacheDir(), fetch, sleep: noSleep });
    await expect(client.select('SELECT 4')).rejects.toBeInstanceOf(QueryTimeout);
  });

  it('waits between requests', async () => {
    let now = 0;
    const sleep = vi.fn((ms: number) => {
      now += ms;
      return Promise.resolve();
    });
    const fetch = vi.fn(() => Promise.resolve(ok([])));
    const client = createSparqlClient({
      cacheDir: cacheDir(),
      fetch,
      sleep,
      now: () => now,
      intervalMs: 1000,
    });
    await client.select('A');
    await client.select('B');
    expect(sleep).toHaveBeenCalledWith(1000);
  });
});

describe('readTaxonRow', () => {
  const v = (value: string) => ({ value });
  it('reads ids, lists, status and extinct markers', () => {
    const r = readTaxonRow({
      taxon: v('http://www.wikidata.org/entity/Q140'),
      scientific: v('Panthera leo'),
      rankItem: v('http://www.wikidata.org/entity/Q7432'),
      enLabel: v('lion'),
      sitelinks: v('300'),
      enwiki: v('Lion'),
      commons: v('Lion|African lion'),
      parents: v('Q127960|Q100'),
      statuses: v('Q278113'),
      types: v('Q16521'),
    });
    expect(r).toEqual({
      qid: 'Q140',
      scientific: 'Panthera leo',
      rank: 'Q7432',
      label: 'lion',
      commonNames: ['Lion', 'African lion'],
      parents: ['Q100', 'Q127960'],
      sitelinks: 300,
      enwiki: 'Lion',
      iucn: 'VU',
      unknownStatuses: [],
      extinct: false,
    });
  });

  it('flags extinct taxa by IUCN status or by kind of item', () => {
    const base = { taxon: v('x/Q1'), sitelinks: v('1') };
    expect(readTaxonRow({ ...base, statuses: v('Q237350') }).extinct).toBe(true);
    expect(readTaxonRow({ ...base, types: v('Q23038290') }).extinct).toBe(true);
    expect(readTaxonRow({ ...base, statuses: v('Q211005|Q237350') }).iucn).toBe('EX');
  });

  it("reads Wikidata's endangered item as EN, and never stores a status it doesn't know", () => {
    const base = { taxon: v('x/Q1'), sitelinks: v('1') };
    expect(readTaxonRow({ ...base, statuses: v('Q96377276') }).iucn).toBe('EN');
    const odd = readTaxonRow({ ...base, statuses: v('Q158862|Q211005') });
    expect(odd.iucn).toBe('LC');
    expect(odd.unknownStatuses).toEqual(['Q158862']);
    expect(readTaxonRow({ ...base, statuses: v('Q3350324') }).iucn).toBeNull();
  });
});

describe('iucnOf', () => {
  it('takes the most severe listed status and ignores the rest', () => {
    expect(iucnOf(['Q211005', 'Q219127'])).toBe('CR');
    expect(iucnOf(['Q96377276'])).toBe('EN');
    expect(iucnOf(['Q3350324'])).toBeNull();
    expect(iucnOf([])).toBeNull();
  });
});
