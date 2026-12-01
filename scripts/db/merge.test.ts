import { describe, expect, it } from 'vitest';
import { curatedDrift, mergeAll, mergeAnimal, seedCurated } from './merge';
import type { DbRecord } from './types';

const source = (id: string, extra: Partial<DbRecord> = {}): DbRecord => ({
  id,
  qid: 'Q140',
  kind: 'species',
  rank: 'species',
  scientific: 'Panthera leo',
  display: 'Lion',
  aliases: ['Panthera leo'],
  parent: 'felidae',
  root: 'Mammalia',
  class: 'mammal',
  sitelinks: 300,
  extinct: false,
  ...extra,
});

describe('merge order: curated over source', () => {
  it('lets every curated field win', () => {
    const merged = mergeAnimal(
      source('lion'),
      { display: 'Lion!', aliases: [], parent: 'big-cat', emoji: '🦁' },
      'lion',
    );
    expect(merged).toMatchObject({ display: 'Lion!', parent: 'big-cat', emoji: '🦁' });
    expect(merged.qid).toBe('Q140');
    expect(merged.scientific).toBe('Panthera leo');
  });

  it("adds up aliases: the curated ones first, then the database's, each once", () => {
    const merged = mergeAnimal(
      source('lion'),
      { aliases: ['king of beasts', 'PANTHERA LEO'] },
      'lion',
    );
    expect(merged.aliases).toEqual(['king of beasts', 'PANTHERA LEO']);
    const kept = mergeAnimal(source('lion'), { aliases: ['king of beasts'] }, 'lion');
    expect(kept.aliases).toEqual(['king of beasts', 'Panthera leo']);
  });

  it('takes out database aliases a curated removeAliases lists, and keeps that list out', () => {
    const merged = mergeAnimal(source('lion'), { removeAliases: ['panthera leo'] }, 'lion');
    expect(merged.aliases).toEqual([]);
    expect(merged).not.toHaveProperty('removeAliases');
  });

  it('merges traits key by key, the curated value winning', () => {
    const merged = mergeAnimal(
      { ...source('lion'), traits: { class: 'mammal', size: 'large' } } as DbRecord,
      { traits: { size: 'huge', diet: 'carnivore' } },
      'lion',
    );
    expect(merged.traits).toEqual({ class: 'mammal', size: 'huge', diet: 'carnivore' });
  });

  it('keeps the source as is without a curated entry, and the id from the key', () => {
    expect(mergeAnimal(source('lion'), undefined, 'lion')).toEqual(source('lion'));
    expect(mergeAnimal(source('lion'), { id: 'other' }, 'lion').id).toBe('lion');
  });

  it('includes curated-only animals (an old group with no taxon), sorted by id', () => {
    const all = mergeAll([source('lion'), source('cheetah')], {
      'big-cat': { display: 'Big cat', kind: 'group' },
      lion: { emoji: '🦁' },
    });
    expect(all.map((a) => a.id)).toEqual(['big-cat', 'cheetah', 'lion']);
    expect(all[0]).toEqual({ id: 'big-cat', display: 'Big cat', kind: 'group' });
    expect(all[2]?.emoji).toBe('🦁');
  });
});

describe('seedCurated', () => {
  it('takes every field of every animals.json entry, keyed by id', () => {
    const { curated, added } = seedCurated([{ id: 'lion', display: 'Lion', level: 1 }], null);
    expect(curated).toEqual({ lion: { display: 'Lion', level: 1 } });
    expect(added).toEqual(['lion']);
  });

  it('never changes an existing entry, only appends new animals', () => {
    const { curated, added } = seedCurated(
      [
        { id: 'lion', display: 'Lion' },
        { id: 'tiger', display: 'Tiger' },
      ],
      { lion: { display: 'Hand-edited lion' } },
    );
    expect(curated.lion).toEqual({ display: 'Hand-edited lion' });
    expect(curated.tiger).toEqual({ display: 'Tiger' });
    expect(added).toEqual(['tiger']);
  });
});

describe('curatedDrift', () => {
  it('lists each field where curated.json no longer matches animals.json', () => {
    const animals = [
      { id: 'lion', display: 'Lion', palette: 'lion-new', traits: { class: 'mammal' } },
      { id: 'tiger', display: 'Tiger' },
      { id: 'new-one', display: 'New' },
    ];
    const curated = {
      lion: { display: 'Lion', palette: 'lion', traits: { class: 'mammal' }, note: 'x' },
      tiger: { display: 'Tiger' },
    };
    expect(curatedDrift(animals, curated)).toEqual([
      { id: 'lion', field: 'note' },
      { id: 'lion', field: 'palette' },
    ]);
  });
});
