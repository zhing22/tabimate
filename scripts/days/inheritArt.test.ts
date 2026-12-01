import { describe, expect, it } from 'vitest';
import { CLASS_ART } from '../../src/config/animalArt';
import { artFor, type ArtNode } from './inheritArt';

const beetleArt = {
  archetype: 'beetle',
  movement: 'land',
  size: 'S',
  tint: '#202020',
  emoji: '🪲',
} as const;
const nodes = new Map<string, ArtNode>(
  [
    { id: 'insect-order', class: 'insect' },
    { id: 'beetle', parent: 'insect-order', representative: 'ladybird', own: beetleArt },
    { id: 'ladybird', parent: 'beetle', own: { ...beetleArt, palette: 'ladybird' } },
    { id: 'genus', parent: 'beetle' },
    { id: 'stag-beetle', parent: 'genus', class: 'insect', bodySize: 'medium' },
    { id: 'lone-bird', class: 'bird' },
    { id: 'nothing' },
  ].map((n: ArtNode) => [n.id, n]),
);
const art = (id: string) => artFor(nodes.get(id)!, nodes);

describe('artFor', () => {
  it('keeps hand-set art', () => {
    expect(art('ladybird')).toEqual({ ...beetleArt, palette: 'ladybird' });
  });

  it("takes the nearest ancestor's look, its representative's palette, and its own body size", () => {
    expect(art('stag-beetle')).toEqual({ ...beetleArt, size: 'M', palette: 'ladybird' });
  });

  it("falls back to the class's look, with no palette (drawn as emoji until it has one)", () => {
    expect(art('lone-bird')).toEqual(CLASS_ART.bird);
    expect(art('insect-order')).toEqual(CLASS_ART.insect);
    expect(art('nothing').archetype).toBe('animal');
  });
});
