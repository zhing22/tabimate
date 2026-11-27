import { describe, expect, it } from 'vitest';
import { dietOf, eltonTraits, parseElton } from './elton';

const share = (over: Record<string, number>) => ({
  'Diet-Inv': 0,
  'Diet-Vend': 0,
  'Diet-Vect': 0,
  'Diet-Vfish': 0,
  'Diet-Vunk': 0,
  'Diet-Scav': 0,
  'Diet-Fruit': 0,
  'Diet-Nect': 0,
  'Diet-Seed': 0,
  'Diet-PlantO': 0,
  ...over,
});

describe('dietOf (EltonTraits shares to our diets)', () => {
  it('names each food that is at least half the diet', () => {
    expect(dietOf(share({ 'Diet-Inv': 100 }))).toEqual(['insectivore']);
    expect(dietOf(share({ 'Diet-Vend': 30, 'Diet-Vect': 30, 'Diet-Inv': 40 }))).toEqual([
      'carnivore',
    ]);
    expect(dietOf(share({ 'Diet-Seed': 30, 'Diet-PlantO': 70 }))).toEqual(['herbivore']);
  });

  it('adds omnivore when animal and plant food are both large, and gives none for a spread diet', () => {
    expect(dietOf(share({ 'Diet-Inv': 40, 'Diet-Fruit': 60 }))).toEqual(['frugivore', 'omnivore']);
    expect(dietOf(share({ 'Diet-Inv': 30, 'Diet-Vfish': 30, 'Diet-Scav': 40 }))).toEqual([]);
  });
});

describe('parseElton and eltonTraits', () => {
  const head =
    'MSW3_ID\tScientific\tDiet-Inv\tDiet-Vend\tDiet-Vect\tDiet-Vfish\tDiet-Vunk\tDiet-Scav\tDiet-Fruit\tDiet-Nect\tDiet-Seed\tDiet-PlantO\tActivity-Nocturnal\tActivity-Crepuscular\tActivity-Diurnal';
  const mammals = [
    head,
    '1\tTachyglossus aculeatus\t100\t0\t0\t0\t0\t0\t0\t0\t0\t0\t1\t1\t0',
    '2\tPanthera leo\t0\t90\t0\t0\t0\t10\t0\t0\t0\t0\t1\t1\t1',
    '\t\t\t\t\t\t\t\t\t\t\t\t\t\t',
  ].join('\n');

  it('reads diets and activity by scientific name, skipping blank rows', () => {
    const rows = parseElton(mammals);
    expect(rows.map((r) => r.scientific)).toEqual(['Tachyglossus aculeatus', 'Panthera leo']);
    const traits = eltonTraits(rows);
    expect(traits.get('tachyglossus aculeatus')).toEqual({
      diet: ['insectivore'],
      nocturnal: true,
    });
    // Active by day and by night: nocturnal is left unknown.
    expect(traits.get('panthera leo')).toEqual({ diet: ['carnivore'] });
  });

  it("reads a bird's single nocturnal flag", () => {
    const birds = [
      'Scientific\tDiet-Inv\tDiet-Vend\tDiet-Vect\tDiet-Vfish\tDiet-Vunk\tDiet-Scav\tDiet-Fruit\tDiet-Nect\tDiet-Seed\tDiet-PlantO\tNocturnal',
      'Tyto alba\t10\t90\t0\t0\t0\t0\t0\t0\t0\t0\t1',
    ].join('\n');
    expect(eltonTraits(parseElton(birds)).get('tyto alba')).toEqual({
      diet: ['carnivore'],
      nocturnal: true,
    });
  });
});
