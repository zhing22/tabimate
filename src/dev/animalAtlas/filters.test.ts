import { describe, expect, it } from 'vitest';
import type { AnimalFlag } from '@/config/animalAtlas';
import type { AtlasAnimal } from './catalogueFormat';
import {
  classCounts,
  DEFAULT_QUERY,
  filterAnimals,
  gridRows,
  readQuery,
  rowOf,
  sortAnimals,
  toCsv,
  writeQuery,
  type AtlasQuery,
} from './filters';

const animal = (over: Partial<AtlasAnimal> & Pick<AtlasAnimal, 'id'>): AtlasAnimal => ({
  kind: 'species',
  display: over.id,
  scientific: '',
  class: 'mammal',
  family: '',
  archetype: 'mammal',
  palette: 'mammal',
  override: '',
  plain: false,
  movement: 'land',
  sprite: 'class',
  paletteSource: 'seeded',
  colours: [],
  pattern: [],
  rank: 1,
  wiki: '',
  emoji: '🐾',
  ...over,
});

const ANIMALS = [
  animal({
    id: 'lion',
    display: 'Lion',
    scientific: 'Panthera leo',
    archetype: 'lion',
    sprite: 'bespoke',
    paletteSource: 'own',
    rank: 2,
  }),
  animal({ id: 'robin', display: 'Robin', class: 'bird', archetype: 'songbird', rank: 3 }),
  animal({
    id: 'aardvark',
    display: 'Aardvark',
    archetype: 'aardvark',
    sprite: 'bespoke',
    rank: 5,
  }),
  animal({
    id: 'wren',
    display: 'Wren',
    class: 'bird',
    archetype: 'songbird',
    paletteSource: 'draft',
    rank: 1,
  }),
];
const FLAGS: Record<string, AnimalFlag[]> = { robin: ['own-sprite'] };
const flagsOf = (id: string) => FLAGS[id] ?? [];
const q = (over: Partial<AtlasQuery>): AtlasQuery => ({ ...DEFAULT_QUERY, ...over });
const ids = (list: readonly AtlasAnimal[]) => list.map((a) => a.id);

describe('the atlas query in the URL', () => {
  it('writes only what differs from the default, and reads it back', () => {
    const query = q({
      q: 'cat',
      cls: 'mammal',
      sprite: 'class',
      group: true,
      size: 3,
      at: 120,
      open: 'lion',
    });
    const params = writeQuery(query);
    expect(params.toString()).toBe(
      'q=cat&class=mammal&sprite=class&group=1&size=3&at=120&open=lion',
    );
    expect(readQuery(params)).toEqual(query);
    expect(writeQuery(DEFAULT_QUERY).toString()).toBe('');
  });

  it('falls back to the default for anything it does not know', () => {
    const read = readQuery(new URLSearchParams('sprite=x&palette=y&flag=z&sort=w&size=9&at=-3'));
    expect(read).toEqual(DEFAULT_QUERY);
  });
});

describe('filterAnimals', () => {
  it('searches the name and the scientific name, ignoring case', () => {
    expect(ids(filterAnimals(ANIMALS, q({ q: 'PANTHERA' }), flagsOf))).toEqual(['lion']);
    expect(ids(filterAnimals(ANIMALS, q({ q: 'wr' }), flagsOf))).toEqual(['wren']);
  });

  it('filters by class, archetype, sprite and palette source', () => {
    expect(ids(filterAnimals(ANIMALS, q({ cls: 'bird' }), flagsOf))).toEqual(['robin', 'wren']);
    expect(ids(filterAnimals(ANIMALS, q({ arch: 'lion' }), flagsOf))).toEqual(['lion']);
    expect(ids(filterAnimals(ANIMALS, q({ sprite: 'bespoke' }), flagsOf))).toEqual([
      'lion',
      'aardvark',
    ]);
    expect(ids(filterAnimals(ANIMALS, q({ palette: 'draft' }), flagsOf))).toEqual(['wren']);
  });

  it('filters by review flag: any, none, or one flag', () => {
    expect(ids(filterAnimals(ANIMALS, q({ flag: 'any' }), flagsOf))).toEqual(['robin']);
    expect(ids(filterAnimals(ANIMALS, q({ flag: 'own-sprite' }), flagsOf))).toEqual(['robin']);
    expect(ids(filterAnimals(ANIMALS, q({ flag: 'palette-wrong' }), flagsOf))).toEqual([]);
    expect(filterAnimals(ANIMALS, q({ flag: 'none' }), flagsOf)).toHaveLength(3);
  });

  it('counts each class under the other filters, most first', () => {
    expect(classCounts(ANIMALS, q({ cls: 'bird' }), flagsOf)).toEqual([
      ['bird', 2],
      ['mammal', 2],
    ]);
    expect(classCounts(ANIMALS, q({ sprite: 'bespoke' }), flagsOf)).toEqual([['mammal', 2]]);
  });
});

describe('sortAnimals', () => {
  it('sorts by popularity, A to Z, or archetype then popularity', () => {
    expect(ids(sortAnimals(ANIMALS, 'popularity'))).toEqual(['wren', 'lion', 'robin', 'aardvark']);
    expect(ids(sortAnimals(ANIMALS, 'az'))).toEqual(['aardvark', 'lion', 'robin', 'wren']);
    expect(ids(sortAnimals(ANIMALS, 'archetype'))).toEqual(['aardvark', 'lion', 'wren', 'robin']);
  });
});

describe('gridRows', () => {
  it('cuts the list into rows of `columns` cells', () => {
    const { order, rows } = gridRows(sortAnimals(ANIMALS, 'popularity'), 3, false);
    expect(ids(order)).toEqual(['wren', 'lion', 'robin', 'aardvark']);
    expect(rows).toEqual([
      { kind: 'cells', from: 0, to: 3 },
      { kind: 'cells', from: 3, to: 4 },
    ]);
    expect(rowOf(rows, 3)).toBe(1);
  });

  it('groups by archetype, the largest first, a header row over each', () => {
    const { order, rows } = gridRows(sortAnimals(ANIMALS, 'popularity'), 3, true);
    expect(ids(order)).toEqual(['wren', 'robin', 'aardvark', 'lion']);
    expect(rows).toEqual([
      { kind: 'header', archetype: 'songbird', count: 2 },
      { kind: 'cells', from: 0, to: 2 },
      { kind: 'header', archetype: 'aardvark', count: 1 },
      { kind: 'cells', from: 2, to: 3 },
      { kind: 'header', archetype: 'lion', count: 1 },
      { kind: 'cells', from: 3, to: 4 },
    ]);
    expect(rowOf(rows, 3)).toBe(4); // the first of its group: its header
    expect(rowOf(rows, 1)).toBe(1);
  });
});

describe('toCsv', () => {
  it('writes the columns, quoting what needs it', () => {
    const csv = toCsv([animal({ id: 'x', display: 'Grey, "big" cat', rank: 7 })]);
    expect(csv).toBe(
      'id,display,class,archetype,sprite source,palette source,popularity\n' +
        'x,"Grey, ""big"" cat",mammal,mammal,class,seeded,7\n',
    );
  });
});
