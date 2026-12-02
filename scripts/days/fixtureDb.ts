// A tiny animal database for the day compiler's tests: big cats (hand-set art),
// a hand-made antelope group with no taxon, database-only animals that inherit
// their look, and one whose display clashes with a curated name.
import type { Curated } from '../db/merge.ts';
import type { DbRecord } from '../db/types.ts';
import type { AnimalTraits } from '../../src/core/types.ts';
import { buildDbAnimals } from './dbAnimals.ts';
import type { PromptSource } from './sources.ts';

const record = (
  id: string,
  kind: DbRecord['kind'],
  parent: string | null,
  sitelinks: number,
  extra: Partial<DbRecord> = {},
): DbRecord => ({
  id,
  qid: `Q${sitelinks}`,
  kind,
  rank: kind === 'group' ? 'genus' : 'species',
  scientific: extra.scientific ?? null,
  display: id[0]!.toUpperCase() + id.slice(1).replace(/-/g, ' '),
  aliases: [],
  parent,
  root: 'Mammalia',
  sitelinks,
  extinct: false,
  ...extra,
});

const art = (archetype: string, palette?: string) => ({
  archetype,
  movement: 'land',
  size: 'L',
  tint: '#a06030',
  emoji: '🐾',
  ...(palette ? { palette } : {}),
});

export const FIXTURE_RECORDS: DbRecord[] = [
  record('big-cat', 'group', null, 90, { representative: 'lion', scientific: 'Panthera' }),
  record('lion', 'species', 'big-cat', 200, { scientific: 'Panthera leo' }),
  record('tiger', 'species', 'big-cat', 180),
  record('cave-lion', 'species', 'big-cat', 40),
  record('impala', 'species', 'antelope', 60),
  record('gemsbok', 'species', 'antelope', 50),
  record('springbok', 'species', 'antelope', 45),
  record('saiga', 'species', 'antelope', 30),
  record('lion-genus', 'group', 'big-cat', 5, {
    display: 'Lion',
    representative: 'lion',
    scientific: 'Leo',
  }),
];

export const FIXTURE_CURATED: Curated = {
  'big-cat': { display: 'Big cat', ...art('big-cat') },
  lion: { ...art('big-cat', 'lion'), aliases: ['king of beasts'] },
  tiger: { ...art('big-cat', 'tiger') },
  antelope: {
    display: 'Antelope',
    aliases: [],
    kind: 'group',
    representative: 'impala',
    ...art('antelope'),
  },
};

const continent = (...c: string[]) => ({ class: 'mammal', continent: c }) as AnimalTraits;
export const FIXTURE_TRAITS = new Map<string, AnimalTraits>([
  ['lion', continent('africa', 'asia')],
  ['tiger', continent('asia')],
  ['cave-lion', { ...continent('europe'), extinct: true }],
  ['impala', continent('africa')],
  ['gemsbok', continent('africa')],
  ['springbok', continent('africa')],
  ['saiga', continent('asia')],
]);

export const FIXTURE_PALETTES = {
  lion: ['#000000', '#111111', '#222222', '#333333', '#444444', '#555555'],
  'lion-plain': ['#000000', '#111111', '#222222', '#333333', '#444444', '#666666'],
  tiger: ['#000000', '#111111', '#222222', '#333333', '#444444', '#777777'],
};

export const fixtureDb = () =>
  buildDbAnimals({ records: FIXTURE_RECORDS, traits: FIXTURE_TRAITS, curated: FIXTURE_CURATED });

/** A prompt source with the given rule and the defaults. */
export const prompt = (
  id: string,
  rule: PromptSource['rule'],
  over: Partial<PromptSource> = {},
): PromptSource => ({
  id,
  text: `Name an animal: ${id}`,
  category: 'test',
  difficulty: 'easy',
  rule,
  include: [],
  exclude: [],
  levels: {},
  specific: false,
  tags: [],
  ...over,
});
