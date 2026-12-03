import { describe, expect, it } from 'vitest';
import { CLASS_ART } from '../../src/config/animalArt';
import { archetypeMapOf, readArchetypeFile } from './archetypeMap';
import { artFor, type ArtNode } from './inheritArt';

const beetleArt = {
  archetype: 'beetle',
  movement: 'land',
  size: 'S',
  tint: '#202020',
  emoji: '🪲',
} as const;
const list: ArtNode[] = [
  { id: 'insect-order', class: 'insect' },
  { id: 'beetle', parent: 'insect-order', representative: 'ladybird', own: beetleArt },
  { id: 'ladybird', parent: 'beetle', own: { ...beetleArt, palette: 'ladybird' } },
  { id: 'genus', parent: 'beetle' },
  { id: 'stag-beetle', parent: 'genus', class: 'insect', bodySize: 'medium' },
  { id: 'lone-bird', class: 'bird' },
  { id: 'nothing' },
];
const nodes = new Map(list.map((n) => [n.id, n]));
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

describe('artFor with db/archetypes.json (v3 Step 10)', () => {
  const moth = { id: 'moth', class: 'insect', scientific: 'Lepidoptera' } as const;
  const owl = {
    id: 'owl',
    class: 'bird',
    own: {
      archetype: 'owl',
      movement: 'sky',
      size: 'M',
      tint: '#806040',
      emoji: '🦉',
      palette: 'barn-owl',
    },
  } as const;
  const tree: ArtNode[] = [
    ...list,
    moth,
    { id: 'luna-moth', parent: 'moth', class: 'insect' },
    { id: 'ladybird-moth', parent: 'beetle', scientific: 'Lepidoptera', class: 'insect' },
    owl,
    { id: 'snowy-owl', parent: 'owl', class: 'bird' },
  ];
  const all = new Map(tree.map((n) => [n.id, n]));
  const file = {
    taxa: new Map([['Lepidoptera', 'butterfly']]),
    palettes: new Map([
      ['butterfly', 'monarch'],
      ['songbird', 'sparrow'],
    ]),
  };
  const map = archetypeMapOf(file, all, () => 1);
  const art = (id: string) => artFor(all.get(id)!, all, map);

  it("draws everything under a mapped taxon with its archetype and the archetype's palette", () => {
    expect(art('luna-moth')).toMatchObject({ archetype: 'butterfly', palette: 'monarch' });
    expect(art('moth')).toMatchObject({ archetype: 'butterfly' });
  });

  it('lets the nearer of a hand-set ancestor and a mapped taxon win', () => {
    // Mapped itself, under the hand-set beetle: its own taxon is nearer.
    expect(art('ladybird-moth').archetype).toBe('butterfly');
    expect(art('stag-beetle')).toMatchObject({ archetype: 'beetle', palette: 'ladybird' });
  });

  it("gives a class sheet the file's palette, and a hand-set archetype its best-known animal's", () => {
    expect(art('lone-bird')).toMatchObject({ archetype: 'songbird', palette: 'sparrow' });
    expect(map.defaults.get('owl')).toMatchObject({ palette: 'barn-owl', movement: 'sky' });
    expect(art('snowy-owl')).toMatchObject({ archetype: 'owl', palette: 'barn-owl' });
  });
});

describe('readArchetypeFile', () => {
  const read = (json: unknown) => () =>
    readArchetypeFile(json, new Set(['butterfly', 'songbird']), new Set(['monarch']));
  it('reads taxa and palettes, refusing a sheet or palette that does not exist', () => {
    expect(
      read({ taxa: { Lepidoptera: 'butterfly' }, palettes: { butterfly: 'monarch' } })().taxa.get(
        'Lepidoptera',
      ),
    ).toBe('butterfly');
    expect(read({ taxa: { Diptera: 'fly' } })).toThrow(/no sprite sheet/);
    expect(read({ palettes: { butterfly: 'nope' } })).toThrow(/palettes.json/);
  });
});
