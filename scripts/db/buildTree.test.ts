import { describe, expect, it } from 'vitest';
import { buildTree, nearestAncestor } from './buildTree';

// Mammalia (root, named) > Carnivora (order, named) > Felidae (family, named)
//   > Pantherinae (subfamily, never a group) > Panthera (genus, unnamed) > lion, tiger
//   > Felis (genus, named) > wildcat
// Ursidae (family, named, no species with names) under Carnivora.
const parents = new Map<string, string[]>([
  ['Mammalia', []],
  ['Carnivora', ['Mammalia']],
  ['Felidae', ['Carnivora']],
  ['Pantherinae', ['Felidae']],
  ['Panthera', ['Pantherinae']],
  ['lion', ['Panthera']],
  ['tiger', ['Panthera']],
  ['Felis', ['Felidae']],
  ['wildcat', ['Felis']],
  ['Ursidae', ['Carnivora']],
]);
const popularity: Record<string, number> = { lion: 300, tiger: 250, wildcat: 100 };
const input = {
  parents,
  groups: new Set(['Mammalia', 'Carnivora', 'Felidae', 'Felis', 'Ursidae']),
  species: new Set(['lion', 'tiger', 'wildcat']),
  roots: new Set(['Mammalia']),
  compare: (a: string, b: string) => (popularity[b] ?? 0) - (popularity[a] ?? 0),
};

describe('buildTree', () => {
  const tree = buildTree(input);

  it("gives a species its nearest kept group, walking through taxa that aren't kept", () => {
    expect(tree.parentOf.get('lion')).toBe('Felidae');
    expect(tree.parentOf.get('wildcat')).toBe('Felis');
  });

  it('nests groups the same way, the root at the top', () => {
    expect(tree.parentOf.get('Felis')).toBe('Felidae');
    expect(tree.parentOf.get('Felidae')).toBe('Carnivora');
    expect(tree.parentOf.get('Carnivora')).toBe('Mammalia');
    expect(tree.parentOf.get('Mammalia')).toBeNull();
  });

  it("makes a group's representative its most popular species at any depth", () => {
    expect(tree.representativeOf.get('Felis')).toBe('wildcat');
    expect(tree.representativeOf.get('Felidae')).toBe('lion');
    expect(tree.representativeOf.get('Mammalia')).toBe('lion');
  });

  it('leaves a group with no species below it without a representative', () => {
    expect(tree.representativeOf.has('Ursidae')).toBe(false);
  });

  it('finds the root of every kept taxon, including the root itself', () => {
    expect(tree.rootOf.get('tiger')).toBe('Mammalia');
    expect(tree.rootOf.get('Mammalia')).toBe('Mammalia');
  });

  it('puts a taxon outside any kept group at the top', () => {
    const lone = buildTree({
      ...input,
      species: new Set(['stray']),
      parents: new Map([['stray', ['nowhere']]]),
    });
    expect(lone.parentOf.get('stray')).toBeNull();
    expect(lone.rootOf.get('stray')).toBeNull();
  });
});

describe('nearestAncestor', () => {
  it('with two parents, takes the nearer kept one, then the lower QID at the same level', () => {
    const links = new Map([
      ['Q9', ['Q30', 'Q20']],
      ['Q30', []],
      ['Q20', ['Q5']],
    ]);
    expect(nearestAncestor('Q9', links, (q) => q === 'Q5' || q === 'Q30')).toBe('Q30');
    expect(nearestAncestor('Q9', links, () => true)).toBe('Q20');
  });

  it('stops on a loop in the data', () => {
    const loop = new Map([
      ['a', ['b']],
      ['b', ['a']],
    ]);
    expect(nearestAncestor('a', loop, (q) => q === 'z')).toBeNull();
  });
});
