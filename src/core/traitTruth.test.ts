import { describe, expect, it } from 'vitest';
import type { AnimalFilter } from './traits';
import { filterTruth, missingTraits } from './traitTruth';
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

const lion = make('lion', { class: 'mammal', continent: ['africa'], legs: 4 });
const mystery = make('mystery', { class: 'mammal' }); // no continent, no legs
const fish = make('fish', { class: 'fish' });

const inAfrica: AnimalFilter = { op: 'includes', trait: 'continent', value: 'africa' };
const mammal: AnimalFilter = { op: 'equals', trait: 'class', value: 'mammal' };
const fourLegs: AnimalFilter = { op: 'range', trait: 'legs', min: 4, max: 4 };

describe('filterTruth (three-valued)', () => {
  it('is unknown, not false, when a trait the rule needs is missing', () => {
    expect(filterTruth(lion, inAfrica)).toBe('true');
    expect(filterTruth(mystery, inAfrica)).toBe('unknown');
    expect(filterTruth(mystery, fourLegs)).toBe('unknown');
    expect(filterTruth(make('none'), mammal)).toBe('unknown');
    expect(filterTruth(fish, mammal)).toBe('false');
  });

  it('follows Kleene logic for and, or and not', () => {
    const and: AnimalFilter = { op: 'and', filters: [mammal, inAfrica] };
    expect(filterTruth(lion, and)).toBe('true');
    expect(filterTruth(mystery, and)).toBe('unknown');
    expect(filterTruth(fish, and)).toBe('false'); // a known false decides it
    const or: AnimalFilter = { op: 'or', filters: [inAfrica, fourLegs] };
    expect(filterTruth(make('legs', { legs: 4 }), or)).toBe('true'); // a known true decides it
    expect(filterTruth(mystery, or)).toBe('unknown');
    expect(filterTruth(make('six', { legs: 6, continent: ['asia'] }), or)).toBe('false');
    expect(filterTruth(mystery, { op: 'not', filter: inAfrica })).toBe('unknown');
    expect(filterTruth(lion, { op: 'not', filter: inAfrica })).toBe('false');
  });

  it('counts a blue source as known absent when the colours are known and have no blue', () => {
    const structural: AnimalFilter = { op: 'equals', trait: 'blueSource', value: 'structural' };
    expect(filterTruth(make('crow', { colours: ['black'] }), structural)).toBe('false');
    expect(filterTruth(make('jay', { colours: ['blue', 'white'] }), structural)).toBe('unknown');
    expect(filterTruth(make('blank'), structural)).toBe('unknown');
    // Unknown colours leave it open too: both would need filling.
    expect(missingTraits(make('blank'), structural)).toEqual(['blueSource', 'colours']);
    expect(missingTraits(make('jay', { colours: ['blue'] }), structural)).toEqual(['blueSource']);
  });

  it('never leaves name, kind, ids or under unknown', () => {
    const blank = make('blank');
    expect(filterTruth(blank, { op: 'kind', kind: 'species' })).toBe('true');
    expect(filterTruth(blank, { op: 'ids', ids: ['lion'] })).toBe('false');
    expect(filterTruth(blank, { op: 'name', name: { rule: 'startsWith', text: 'bl' } })).toBe(
      'true',
    );
    expect(filterTruth(blank, { op: 'under', group: 'cats' }, () => ['cats'])).toBe('true');
  });
});

describe('missingTraits', () => {
  it('names the traits that keep it unknown, sorted, and none once decided', () => {
    const rule: AnimalFilter = { op: 'and', filters: [mammal, inAfrica, fourLegs] };
    expect(missingTraits(mystery, rule)).toEqual(['continent', 'legs']);
    expect(missingTraits(make('half', { class: 'mammal', legs: 4 }), rule)).toEqual(['continent']);
    expect(missingTraits(lion, rule)).toEqual([]);
    expect(missingTraits(fish, rule)).toEqual([]); // false: nothing to fill
  });

  it('skips parts that already decided nothing: a false or alongside an unknown one', () => {
    const or: AnimalFilter = {
      op: 'or',
      filters: [{ op: 'equals', trait: 'class', value: 'fish' }, inAfrica],
    };
    expect(missingTraits(mystery, or)).toEqual(['continent']);
  });
});
