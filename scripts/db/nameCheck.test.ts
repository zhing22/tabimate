import { describe, expect, it } from 'vitest';
import { checkName, closeNames, looksLikePerson } from './nameCheck';

const row = (extra: { commonNames?: string[]; enwiki?: string | null; scientific?: string }) => ({
  commonNames: extra.commonNames ?? [],
  enwiki: extra.enwiki ?? null,
  scientific: extra.scientific ?? null,
});

describe('display-name check', () => {
  it('flags a label that is neither a listed name nor close to the article title', () => {
    expect(
      checkName('don-hugo', 'Don Hugo', row({ enwiki: 'Bombyx mori', scientific: 'Bombyx mori' })),
    ).toMatchObject({
      reason: 'looks like a person or nickname',
      hint: 'Bombyx mori',
    });
    expect(checkName('caveman', 'Caveman', row({ enwiki: 'Homo erectus' }))).toMatchObject({
      reason: 'looks like a person or nickname',
    });
    expect(
      checkName(
        'x',
        'Carduelis cucullata',
        row({ enwiki: 'Red siskin', scientific: 'Spinus cucullatus' }),
      ),
    ).toMatchObject({
      reason: 'differs from the article title',
      hint: 'Red siskin',
    });
    expect(
      checkName(
        'y',
        'Medusa T Pasas',
        row({ enwiki: 'Aequorea victoria', scientific: 'Aequorea victoria' }),
      ),
    ).toMatchObject({
      reason: 'nothing confirms it',
    });
  });

  it('passes listed names, names close to the title, and possessives', () => {
    expect(checkName('a', 'Grey wolf', row({ enwiki: 'Wolf' }))).toBeNull();
    expect(checkName('b', 'Gray fox', row({ enwiki: 'Grey fox' }))).toBeNull();
    expect(checkName('c', 'Puma', row({ commonNames: ['Puma'], enwiki: 'Cougar' }))).toBeNull();
    expect(
      checkName('d', "Steller's sea eagle", row({ enwiki: "Steller's sea eagle" })),
    ).toBeNull();
    expect(checkName('e', 'Jack snipe', row({ enwiki: 'Jack snipe' }))).toBeNull();
    expect(
      checkName('g', 'Juan Fernández fur seal', row({ enwiki: 'Juan Fernández fur seal' })),
    ).toBeNull();
    expect(checkName('f', 'Lonely beetle', row({}))).toBeNull();
  });

  it('compares names by letters, and spots person names and nicknames', () => {
    expect(closeNames('Rüppell’s fox', "Ruppell's fox")).toBe(true);
    expect(closeNames('Bear', 'Bombyx mori')).toBe(false);
    expect(looksLikePerson('Mr Whiskers')).toBe(true);
    expect(looksLikePerson('Heidelberg man')).toBe(true);
    expect(looksLikePerson('Little owl')).toBe(false);
    expect(looksLikePerson("Peters' four-eyed frog")).toBe(false);
    expect(looksLikePerson("Boie's Kukri Snake")).toBe(false);
  });
});
