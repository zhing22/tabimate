import { describe, expect, it } from 'vitest';
import { archetypesInUse } from './usedArchetypes';

describe('archetypesInUse', () => {
  it("collects every compiled day's archetypes with their movements, and the archetype map's", () => {
    const bundles = [
      {
        animals: {
          otter: { archetype: 'otter', movement: 'water' },
          mink: { archetype: 'small-carnivore' },
        },
      },
      { animals: { 'sea-otter': { archetype: 'otter', movement: 'land' } } },
      { nothing: true },
    ];
    const file = {
      taxa: { Mustelidae: 'small-carnivore', Procyonidae: 'raccoon' },
      palettes: { weasel: 'x' },
    };
    const uses = archetypesInUse(bundles, file);
    expect([...uses.keys()].sort()).toEqual(['otter', 'raccoon', 'small-carnivore', 'weasel']);
    expect([...uses.get('otter')!].sort()).toEqual(['land', 'water']);
    expect([...uses.get('small-carnivore')!]).toEqual(['land']);
  });
});
