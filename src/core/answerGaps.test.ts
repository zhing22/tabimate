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
  const lion = new Set(['lion']);

  it('takes the answers given and lists the possible ones with the traits that would decide them', () => {
    const gaps = promptGaps(animals, { rule, answers: lion });
    expect(gaps.answers).toBe(1);
    expect(gaps.possible).toEqual([
      { id: 'okapi', traits: ['diet'] },
      { id: 'aardvark', traits: ['continent', 'diet'] },
    ]);
    expect(gaps.byDefault).toEqual([]);
    expect(traitCounts(gaps.possible)).toEqual([
      ['diet', 2],
      ['continent', 1],
    ]);
  });

  it('leaves answers, excludes and unplayable animals out of the possible ones', () => {
    const gaps = promptGaps(
      animals,
      { rule, answers: new Set(['lion', 'okapi']), exclude: ['aardvark'] },
      { usable: (id) => id !== 'aardvark' },
    );
    expect(gaps.answers).toBe(2);
    expect(gaps.possible).toEqual([]);
    expect(
      promptGaps(animals, { rule, answers: lion }, { usable: (id) => id !== 'okapi' }).possible,
    ).toEqual([{ id: 'aardvark', traits: ['continent', 'diet'] }]);
  });

  it('names answers the game takes only because data is missing (a not over a missing trait)', () => {
    const notCarnivore: AnimalFilter = {
      op: 'not',
      filter: { op: 'includes', trait: 'diet', value: 'carnivore' },
    };
    // The game passes okapi, aardvark and trout (no diet), and an include stays an include.
    const answers = new Set(['okapi', 'aardvark', 'trout', 'wolf']);
    const gaps = promptGaps(animals, { rule: notCarnivore, answers });
    expect(gaps.byDefault).toEqual([
      { id: 'okapi', traits: ['diet'] },
      { id: 'aardvark', traits: ['diet'] },
      { id: 'trout', traits: ['diet'] },
    ]);
    expect(gaps.possible).toEqual([]);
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
    const gaps = promptGaps(animals, { rule, answers: new Set(['lion']) });
    const prompts = [gaps, gaps];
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
