import { describe, expect, it, vi } from 'vitest';
import { createJsonLoader } from './jsonLoader';
import { createNameFinder, nameShardFile } from './nameFinder';

const json = (body: unknown) =>
  new Response(JSON.stringify(body), { headers: { 'content-type': 'application/json' } });
const urlOf = (input: RequestInfo | URL): string =>
  typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;

describe('the name finder', () => {
  it('finds a guess by its normalized name in its prefix shard, fetched once', async () => {
    const fetch = vi.fn((input: RequestInfo | URL) =>
      Promise.resolve(
        urlOf(input) === `/${nameShardFile('re')}`
          ? json({ 'red panda': 'Red panda' })
          : new Response('', { status: 404 }),
      ),
    );
    const find = createNameFinder(createJsonLoader({ baseUrl: '/', fetch }));
    expect(await find('Red Pandas!')).toBe('Red panda');
    expect(await find('red pandaz')).toBeNull();
    expect(await find('zebra')).toBeNull(); // no such shard
    expect(await find('  ')).toBeNull();
    expect(fetch.mock.calls.filter(([u]) => urlOf(u) === `/${nameShardFile('re')}`)).toHaveLength(
      1,
    );
  });

  it('never rejects: offline is null, and the shard is asked for again next time', async () => {
    let online = false;
    const fetch = vi.fn(() =>
      online ? Promise.resolve(json({ okapi: 'Okapi' })) : Promise.reject(new Error('offline')),
    );
    const find = createNameFinder(createJsonLoader({ baseUrl: '/', fetch }));
    expect(await find('okapi')).toBeNull();
    online = true;
    expect(await find('okapi')).toBe('Okapi');
  });
});

describe('the name finder on a split prefix', () => {
  it('follows a split file to the three-letter one', async () => {
    const files: Record<string, unknown> = {
      [`/${nameShardFile('ca')}`]: { $split: true },
      [`/${nameShardFile('cas')}`]: { cassowary: 'Southern cassowary' },
    };
    const fetch = vi.fn((input: RequestInfo | URL) => {
      const body = files[urlOf(input)];
      return Promise.resolve(body ? json(body) : new Response('', { status: 404 }));
    });
    const find = createNameFinder(createJsonLoader({ baseUrl: '/', fetch }));
    expect(await find('Cassowary')).toBe('Southern cassowary');
    expect(await find('cat')).toBeNull(); // its three-letter file doesn't exist
  });
});
