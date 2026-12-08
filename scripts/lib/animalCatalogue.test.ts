import { describe, expect, it } from 'vitest';
import { packCatalogue, unpackCatalogue } from '../../src/dev/animalAtlas/catalogueFormat.ts';
import {
  atlasAnimal,
  familyOf,
  paletteSourceOf,
  popularityRanks,
  spriteSourceOf,
  type CatalogueSource,
} from './animalCatalogue.ts';

const source = (over: Partial<CatalogueSource> & Pick<CatalogueSource, 'id'>): CatalogueSource => ({
  kind: 'species',
  display: over.id,
  art: { archetype: 'mammal', movement: 'land', palette: 'mammal' },
  ownArchetype: false,
  ownPalette: false,
  draft: false,
  classArchetype: 'mammal',
  popularity: [0, 0],
  emoji: '🐾',
  ...over,
});

describe('spriteSourceOf', () => {
  it("is 'class' on the class's fallback sheet, even when set by hand", () => {
    expect(spriteSourceOf(source({ id: 'a', ownArchetype: true }), 'mammal')).toBe('class');
  });

  it("is 'bespoke' for a species with its own sheet, 'family' when borrowed or a group's", () => {
    expect(spriteSourceOf(source({ id: 'a', ownArchetype: true }), 'lion')).toBe('bespoke');
    expect(spriteSourceOf(source({ id: 'a' }), 'big-cat')).toBe('family');
    expect(spriteSourceOf(source({ id: 'a', kind: 'group', ownArchetype: true }), 'big-cat')).toBe(
      'family',
    );
  });
});

describe('paletteSourceOf', () => {
  it('prefers its own palette, then a waiting draft, then a borrowed one', () => {
    expect(paletteSourceOf({ ownPalette: true, draft: true }, 'lion')).toBe('own');
    expect(paletteSourceOf({ ownPalette: false, draft: true }, 'big-cat')).toBe('draft');
    expect(paletteSourceOf({ ownPalette: false, draft: false }, 'big-cat')).toBe('seeded');
    expect(paletteSourceOf({ ownPalette: false, draft: false }, undefined)).toBe('none');
  });
});

describe('popularityRanks', () => {
  it('ranks by pageviews, then sitelinks, then id', () => {
    const ranks = popularityRanks([
      { id: 'b', popularity: [10, 5] },
      { id: 'a', popularity: [10, 5] },
      { id: 'c', popularity: [10, 9] },
      { id: 'd', popularity: [99, 0] },
    ]);
    expect([...ranks]).toEqual([
      ['d', 1],
      ['c', 2],
      ['a', 3],
      ['b', 4],
    ]);
  });
});

describe('familyOf', () => {
  const taxa = new Map([
    ['lion', { parent: 'panthera', rank: 'species', scientific: 'Panthera leo' }],
    ['panthera', { parent: 'felidae', rank: 'genus', scientific: 'Panthera' }],
    ['felidae', { parent: 'carnivora', rank: 'family', scientific: 'Felidae' }],
    ['carnivora', { parent: null, rank: 'order', scientific: 'Carnivora' }],
    ['loop', { parent: 'loop', rank: 'genus' }],
  ]);
  it('finds the nearest family above, or none', () => {
    expect(familyOf('lion', taxa)).toBe('Felidae');
    expect(familyOf('carnivora', taxa)).toBeUndefined();
    expect(familyOf('loop', taxa)).toBeUndefined();
    expect(familyOf('nobody', taxa)).toBeUndefined();
  });
});

describe('atlasAnimal', () => {
  it('draws a group with its representative, plainer', () => {
    const rep = source({
      id: 'lion',
      ownArchetype: true,
      ownPalette: true,
      art: { archetype: 'lion', movement: 'land', palette: 'lion' },
    });
    const group = source({
      id: 'big-cat',
      kind: 'group',
      art: { archetype: 'big-cat', movement: 'land' },
    });
    const a = atlasAnimal(group, 4, rep);
    expect(a).toMatchObject({ archetype: 'lion', palette: 'lion', plain: true, sprite: 'bespoke' });
    expect(a.paletteSource).toBe('own');
  });
});

describe('the catalogue file', () => {
  it('packs and unpacks every field', () => {
    const animals = [
      atlasAnimal(
        source({
          id: 'red-fox',
          display: 'Red fox',
          scientific: 'Vulpes vulpes',
          class: 'mammal',
          family: 'Canidae',
          wiki: 'https://en.wikipedia.org/wiki/Red_fox',
          colours: ['orange', 'white'],
          pattern: ['solid'],
          art: {
            archetype: 'red-fox',
            movement: 'land',
            palette: 'red-fox',
            paletteOverride: { 5: '#ffffff' },
          },
          ownArchetype: true,
        }),
        1,
      ),
      atlasAnimal(
        source({
          id: 'x-moth',
          display: 'X moth',
          scientific: 'Xus mothus',
          wiki: 'https://en.wikipedia.org/wiki/Xus_mothus',
          art: { archetype: 'butterfly', movement: 'sky' },
          classArchetype: 'insect',
        }),
        2,
      ),
      atlasAnimal(source({ id: 'odd', wiki: 'https://en.wikipedia.org/wiki/Odd_(animal)' }), 3),
    ];
    const file = packCatalogue(animals, '2026-12-08');
    expect(file.rows[0]![16]).toBe('~');
    expect(file.rows[1]![16]).toBe('^');
    expect(unpackCatalogue(JSON.parse(JSON.stringify(file)) as typeof file)).toEqual(animals);
  });
});
