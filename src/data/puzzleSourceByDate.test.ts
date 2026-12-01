import { describe, expect, it, vi } from 'vitest';
import { shiftKey } from '@/core/date';
import { dayBundleFile, readDayBundle } from './dayBundle';
import { BUNDLE_KEY, dayBundleJson } from './dayBundleFixture';
import { createJsonLoader } from './jsonLoader';
import { createPuzzleSourceByDate, playsFromBundle } from './puzzleSourceByDate';
import { FIXTURE_KEY, fixtureAnimals, fixturePuzzle } from './testFixtures';

const json = (body: unknown) =>
  new Response(JSON.stringify(body), { headers: { 'content-type': 'application/json' } });
const urlOf = (input: RequestInfo | URL): string =>
  typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;

function sourceWith(routes: Record<string, unknown>) {
  const fetch = vi.fn((input: RequestInfo | URL) => {
    const body = routes[urlOf(input)];
    return Promise.resolve(body === undefined ? new Response('', { status: 404 }) : json(body));
  });
  return { fetch, source: createPuzzleSourceByDate(createJsonLoader({ baseUrl: '/', fetch })) };
}

const routes = {
  '/data/animals.json': fixtureAnimals(),
  [`/data/puzzles/${FIXTURE_KEY}.json`]: fixturePuzzle(),
  [`/${dayBundleFile(BUNDLE_KEY)}`]: dayBundleJson(),
};

describe('puzzles by date', () => {
  it('plays days from V3_FROM from their compiled bundle, without animals.json', async () => {
    const { fetch, source } = sourceWith(routes);
    expect(playsFromBundle(BUNDLE_KEY)).toBe(true);
    const puzzle = await source.getPuzzle(BUNDLE_KEY);
    expect(puzzle?.prompts).toHaveLength(7);
    const animals = await source.getAnimals(BUNDLE_KEY);
    expect(animals.get('okapi')?.aliases).toEqual(['forest giraffe']);
    expect(animals.get('okapi')?.traits?.class).toBe('mammal');
    expect((await source.getDayArt(BUNDLE_KEY))?.art.get('okapi')?.palette).toBe('okapi');
    expect(fetch.mock.calls.map(([url]) => urlOf(url))).toEqual([`/${dayBundleFile(BUNDLE_KEY)}`]);
  });

  it('plays older days from their puzzle file and animals.json, with no art of their own', async () => {
    const { source } = sourceWith(routes);
    expect(playsFromBundle(FIXTURE_KEY)).toBe(false);
    expect((await source.getPuzzle(FIXTURE_KEY))?.prompts).toHaveLength(3);
    expect((await source.getAnimals(FIXTURE_KEY)).has('platypus')).toBe(true);
    expect(await source.getDayArt(FIXTURE_KEY)).toBeNull();
  });

  it('has no puzzle for a day with no bundle yet', async () => {
    const { source } = sourceWith(routes);
    expect(await source.getPuzzle(shiftKey(BUNDLE_KEY, 1))).toBeNull();
  });
});

describe('readDayBundle', () => {
  const read = (json: unknown) => readDayBundle(json, { file: 'day.json', key: BUNDLE_KEY });

  it('builds the animals from the answers and related ones, with their parents', () => {
    const day = read(dayBundleJson());
    expect(day.animals.get('hoofed')).toMatchObject({ kind: 'group', representative: 'giraffe' });
    expect(day.animals.get('giraffid')?.parent).toBe('hoofed');
  });

  it('refuses an animal with no names, names that differ across prompts, or two CRs', () => {
    const noNames = { ...dayBundleJson(), related: {} };
    expect(() => read(noNames)).toThrow(/hoofed.*no prompt/);
    const bundle = dayBundleJson();
    const renamed = {
      ...bundle.prompts[1]!,
      answers: [{ ...bundle.prompts[1]!.answers[0]!, display: 'Okapia' }],
    };
    expect(() =>
      read({ ...bundle, prompts: [bundle.prompts[0], renamed, ...bundle.prompts.slice(2)] }),
    ).toThrow(/named differently/);
    const twoCr = {
      ...bundle.prompts[0]!,
      answers: bundle.prompts[0]!.answers.map((a) => ({ ...a, level: 5 })),
    };
    expect(() => read({ ...bundle, prompts: [twoCr, ...bundle.prompts.slice(1)] })).toThrow(
      /level-5/,
    );
  });
});
