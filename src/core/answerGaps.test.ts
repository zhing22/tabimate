import { describe, expect, it } from 'vitest';
import { popularityBands, promptGaps, rankTraitGaps, traitCounts } from './answerGaps';
import type { AnimalFilter } from './traits';
import type { Animal, AnimalTraits } from './types';

const make = (id: string, traits: AnimalTraits = {}): Animal => ({
  id,
  display: id,
  aliases: [],
  archetype: 'test',
  movement: 'land',
  size: 'M',
  tint: '#808080',
  emoji: 'x',
  kind: 'species',
  traits,
});

const animals = [
  make('lion', { class: 'mammal', continent: ['africa'], diet: ['carnivore'] }),
  make('okapi', { class: 'mammal', continent: ['africa'] }), // diet unknown
  make('aardvark', { class: 'mammal' }), // continent and diet unknown
  make('trout', { class: 'fish', continent: ['europe'] }),
  make('wolf', { class: 'mammal', continent: ['europe'], diet: ['carnivore'] }),
];
const rule: AnimalFilter = {
  op: 'and',
  filters: [
    { op: 'includes', trait: 'continent', value: 'africa' },
    { op: 'includes', trait: 'diet', value: 'carnivore' },
  ],
};

describe('promptGaps', () => {
  it('counts answers and lists possible ones with the traits that would decide them', () => {
    const gaps = promptGaps(animals, { rule });
    expect(gaps.answers).toBe(1);
    expect(gaps.possible).toEqual([
      { id: 'okapi', traits: ['diet'] },
      { id: 'aardvark', traits: ['continent', 'diet'] },
    ]);
    expect(traitCounts(gaps.possible)).toEqual([
      ['diet', 2],
      ['continent', 1],
    ]);
  });

  it('counts includes as answers and leaves excludes out of both', () => {
    const gaps = promptGaps(animals, { rule, include: ['trout'], exclude: ['okapi'] });
    expect(gaps.answers).toBe(2);
    expect(gaps.possible.map((p) => p.id)).toEqual(['aardvark']);
  });
});

describe('popularityBands', () => {
  it('bands by rank over every animal, best known first', () => {
    const many = Array.from({ length: 1_200 }, (_, i) => ({
      id: `a${i}`,
      popularity: [5_000 - i],
    }));
    const bands = popularityBands(many);
    expect(bands.get('a0')).toBe('top 1k');
    expect(bands.get('a999')).toBe('top 1k');
    expect(bands.get('a1000')).toBe('1k-5k');
  });
});

describe('rankTraitGaps', () => {
  it('ranks traits by the possible answers they unlock, with those they settle alone, by class and band', () => {
    const prompts = [promptGaps(animals, { rule }), promptGaps(animals, { rule })];
    const ranked = rankTraitGaps(prompts, (id) => ({
      className: id === 'aardvark' ? 'mammal' : 'other',
      band: id === 'okapi' ? 'top 1k' : 'rest',
    }));
    expect(ranked.map((r) => [r.trait, r.possible, r.alone])).toEqual([
      ['diet', 4, 2],
      ['continent', 2, 0],
    ]);
    expect(Object.fromEntries(ranked[0]!.byClass)).toEqual({ other: 2, mammal: 2 });
    expect(Object.fromEntries(ranked[0]!.byBand)).toEqual({ 'top 1k': 2, rest: 2 });
  });
});
