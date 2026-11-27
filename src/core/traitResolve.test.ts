import { describe, expect, it } from 'vitest';
import {
  dropInapplicable,
  originLabel,
  resolveTraits,
  traitLayers,
  type ResolveInput,
} from './traitResolve';
import type { AnimalTraits } from './types';

// Aves (Q5113) > Sphenisciformes (Q9147) > Emperor penguin (Q1).
const rules = new Map<string, AnimalTraits>([
  ['Q5113', { class: 'bird', feathers: true, legs: 2, flies: true, eggs: true }],
  ['Q9147', { flies: false, habitat: ['ocean'] }],
]);

const penguin = (extra: Partial<ResolveInput> = {}): ResolveInput => ({
  qid: 'Q1',
  ancestors: ['Q9147', 'Q5113'],
  rules,
  sources: [],
  ...extra,
});

describe('resolveTraits', () => {
  it('inherits every rule up the tree, the nearest rule winning a trait', () => {
    const { traits, from } = resolveTraits(penguin());
    expect(traits).toEqual({
      class: 'bird',
      feathers: true,
      legs: 2,
      flies: false,
      eggs: true,
      habitat: ['ocean'],
    });
    expect(from.flies).toEqual({ kind: 'rule', qid: 'Q9147' });
    expect(from.legs).toEqual({ kind: 'rule', qid: 'Q5113' });
  });

  it('puts source data over rules, and curated over everything', () => {
    const { traits, from } = resolveTraits(
      penguin({
        sources: [
          { source: 'iucn', traits: { iucn: 'NT' } },
          { source: 'eltontraits', traits: { diet: ['piscivore'], habitat: ['coast'] } },
        ],
        curated: { habitat: ['polar', 'ocean'] },
      }),
    );
    expect(traits.habitat).toEqual(['polar', 'ocean']);
    expect(from.habitat).toEqual({ kind: 'curated' });
    expect(traits.diet).toEqual(['piscivore']);
    expect(from.diet).toEqual({ kind: 'source', source: 'eltontraits' });
    expect(traits.iucn).toBe('NT');
  });

  it('lets an earlier source win a trait two sources have', () => {
    const { traits } = resolveTraits(
      penguin({
        sources: [
          { source: 'a', traits: { nocturnal: false } },
          { source: 'b', traits: { nocturnal: true } },
        ],
      }),
    );
    expect(traits.nocturnal).toBe(false);
  });

  it('applies a rule on the taxon itself before its ancestors, and leaves unknown absent', () => {
    const own = new Map<string, AnimalTraits>([...rules, ['Q1', { size: 'large' }]]);
    const { traits } = resolveTraits(penguin({ rules: own }));
    expect(traits.size).toBe('large');
    expect('colours' in traits).toBe(false);
    const orphan = resolveTraits({ ancestors: [], rules, sources: [] });
    expect(orphan.traits).toEqual({});
  });
});

describe('traitLayers', () => {
  it('orders curated, sources, then rules nearest first', () => {
    const layers = traitLayers(
      penguin({ curated: { size: 'medium' }, sources: [{ source: 'iucn', traits: {} }] }),
    );
    expect(layers.map((l) => originLabel(l.origin))).toEqual([
      'curated',
      'iucn',
      'rule:Q9147',
      'rule:Q5113',
    ]);
  });
});

describe('originLabel', () => {
  it('names each kind of origin', () => {
    expect(originLabel({ kind: 'curated' })).toBe('curated');
    expect(originLabel({ kind: 'source', source: 'eltontraits' })).toBe('eltontraits');
    expect(originLabel({ kind: 'rule', qid: 'Q5113' })).toBe('rule:Q5113');
  });
});

describe('dropInapplicable', () => {
  const origin = { kind: 'rule', qid: 'Q5113' } as const;
  it('keeps a blue source only for an animal whose colours include blue', () => {
    const jay = {
      traits: { colours: ['blue', 'white'], blueSource: 'structural' },
      from: { blueSource: origin },
    } as const;
    expect(dropInapplicable(jay)).toBe(jay);
    const crow = dropInapplicable({
      traits: { colours: ['black'], blueSource: 'structural' },
      from: { blueSource: origin },
    });
    expect(crow).toEqual({ traits: { colours: ['black'] }, from: {} });
    expect(dropInapplicable({ traits: { blueSource: 'structural' }, from: {} }).traits).toEqual({});
  });
});
