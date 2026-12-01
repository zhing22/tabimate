import { describe, expect, it, vi } from 'vitest';
import { ANIMAL_SHARD_COUNT } from '@/config/days';
import { shardOf } from '@/core/shard';
import type { Animal } from '@/core/types';
import { createAnimalDirectory, shardFile } from './animalDirectory';
import { createJsonLoader } from './jsonLoader';
import { fixtureAnimals } from './testFixtures';

const json = (body: unknown) =>
  new Response(JSON.stringify(body), { headers: { 'content-type': 'application/json' } });
const urlOf = (input: RequestInfo | URL): string =>
  typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;

const quokka = {
  display: 'Quokka',
  kind: 'species',
  archetype: 'marsupial',
  movement: 'land',
  size: 'S',
  tint: '#a08060',
  emoji: '🦘',
  class: 'mammal',
};

function directoryWith(routes: Record<string, unknown>) {
  const fetch = vi.fn((input: RequestInfo | URL) => {
    const body = routes[urlOf(input)];
    if (body instanceof Error) return Promise.reject(body);
    return Promise.resolve(body === undefined ? new Response('', { status: 404 }) : json(body));
  });
  const loader = createJsonLoader({ baseUrl: '/', fetch });
  return { fetch, directory: createAnimalDirectory({ loader, today: new Map(), todayArt: null }) };
}

const shardUrl = (id: string) => `/${shardFile(shardOf(id, ANIMAL_SHARD_COUNT))}`;

describe('the animal directory', () => {
  it('has the catalogue, and loads a find from another day from its shard, once', async () => {
    const { fetch, directory } = directoryWith({
      '/data/animals.json': fixtureAnimals(),
      [shardUrl('quokka')]: { quokka },
    });
    const animals = await directory.lookup(['quokka', 'platypus']);
    expect(animals.has('platypus')).toBe(true); // the catalogue
    expect(animals.get('quokka')).toMatchObject({ display: 'Quokka', traits: { class: 'mammal' } });
    await directory.lookup(['quokka']);
    expect(fetch.mock.calls.filter(([url]) => urlOf(url) === shardUrl('quokka'))).toHaveLength(1);
  });

  it('lists the catalogue and what was asked for, a find under its nearest catalogue group', async () => {
    const fetch = vi.fn((input: RequestInfo | URL) =>
      Promise.resolve(
        urlOf(input) === '/data/animals.json'
          ? json(fixtureAnimals())
          : new Response('', { status: 404 }),
      ),
    );
    const today = new Map([
      [
        'duck-genus',
        {
          ...readAnimalFixture('duck-genus', 'group'),
          parent: 'platypus-kin',
          representative: 'eider',
        },
      ],
      ['eider', { ...readAnimalFixture('eider', 'species'), parent: 'duck-genus' }],
      ['platypus-kin', { ...readAnimalFixture('platypus-kin', 'group'), parent: 'platypus' }],
    ]);
    const loader = createJsonLoader({ baseUrl: '/', fetch });
    const directory = createAnimalDirectory({ loader, today, todayArt: null });
    const animals = await directory.lookup(['eider']);
    expect(animals.has('platypus')).toBe(true);
    expect(animals.has('duck-genus')).toBe(false); // today's, but not asked for
    expect(animals.get('eider')?.parent).toBe('platypus'); // the nearest in the catalogue
    expect(directory.known.has('duck-genus')).toBe(true); // still there for portraits
  });

  it('never rejects: an animal it cannot load is left out, and asked for again next time', async () => {
    const routes: Record<string, unknown> = { [shardUrl('quokka')]: new Error('offline') };
    const { directory } = directoryWith(routes);
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect((await directory.lookup(['quokka'])).has('quokka')).toBe(false);
    routes[shardUrl('quokka')] = { quokka };
    expect((await directory.lookup(['quokka'])).has('quokka')).toBe(true);
  });
});

/** A plain animal for today's lookup in these tests. */
function readAnimalFixture(id: string, kind: Animal['kind']): Animal {
  return {
    id,
    display: id,
    aliases: [],
    archetype: 'duck',
    movement: 'water',
    size: 'M',
    tint: '#808080',
    emoji: '🦆',
    kind,
  };
}
