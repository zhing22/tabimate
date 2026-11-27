import { describe, expect, it } from 'vitest';
import { assignIds, idSuffix, slug, type IdCandidate, type OldAnimal } from './ids';
import { matchOldIds } from './oldIdMatch';

const taxon = (qid: string, display: string, extra: Partial<IdCandidate> = {}): IdCandidate => ({
  qid,
  kind: 'species',
  scientific: null,
  display,
  names: [display],
  ...extra,
});
const old = (id: string, display: string, extra: Partial<OldAnimal> = {}): OldAnimal => ({
  id,
  display,
  kind: 'species',
  qid: null,
  scientific: null,
  ...extra,
});

describe('matchOldIds', () => {
  const lion = taxon('Q140', 'Lion', { scientific: 'Panthera leo' });
  const snow = taxon('Q30197', 'Snow leopard', {
    scientific: 'Panthera uncia',
    names: ['Snow leopard', 'Ounce'],
  });
  const penguins = taxon('Q9147', 'Penguins', { kind: 'group', scientific: 'Spheniscidae' });

  it('never matches across kinds: the other kind goes on the unmatched list', () => {
    const moth = taxon('Q5', 'Shark', { scientific: 'Cucullia umbratica' });
    const genus = taxon('Q6', 'Giraffe', { kind: 'group', scientific: 'Giraffa' });
    const match = matchOldIds(
      [
        old('shark', 'Shark', { kind: 'group' }),
        old('giraffe', 'Giraffe', { qid: 'Q6', scientific: 'Giraffa' }),
      ],
      [moth, genus],
    );
    expect(match.byQid.size).toBe(0);
    expect(match.unmatched.map((u) => [u.old.id, u.candidates])).toEqual([
      ['shark', ['Q5']],
      ['giraffe', ['Q6']],
    ]);
  });

  it("matches the old record's own Wikipedia item first, even past a duplicate item", () => {
    const fox = taxon('Q82738', 'Arctic fox', { scientific: 'Vulpes lagopus' });
    const copy = taxon('Q141988009', 'Arctic fox', { scientific: 'Vulpes lagopus' });
    const match = matchOldIds(
      [old('arctic-fox', 'Arctic fox', { qid: 'Q82738', scientific: 'Vulpes lagopus' })],
      [copy, fox],
    );
    expect(match.byQid.get('Q82738')).toBe('arctic-fox');
    expect(match.how.get('arctic-fox')).toBe('qid');
    expect(match.unmatched).toEqual([]);
  });

  it('matches by scientific name first, whatever the display says', () => {
    const match = matchOldIds(
      [old('big-lion', 'King of beasts', { scientific: 'panthera leo' })],
      [lion],
    );
    expect(match.byQid.get('Q140')).toBe('big-lion');
    expect(match.how.get('big-lion')).toBe('scientific');
  });

  it('falls back to the display name against every common name, plurals included', () => {
    const match = matchOldIds(
      [old('ounce', 'ounce'), old('penguin', 'Penguin', { kind: 'group' })],
      [lion, snow, penguins],
    );
    expect(match.byQid.get('Q30197')).toBe('ounce');
    expect(match.byQid.get('Q9147')).toBe('penguin');
    expect(match.how.get('penguin')).toBe('name');
  });

  it('prefers a taxon of the same kind', () => {
    const genus = taxon('Q1', 'Fox', { kind: 'group' });
    const species = taxon('Q2', 'Fox');
    expect(
      matchOldIds([old('fox', 'Fox', { kind: 'group' })], [genus, species]).byQid.get('Q1'),
    ).toBe('fox');
  });

  it('never gives one taxon two old ids, and a scientific match beats a name match', () => {
    const match = matchOldIds(
      [old('by-name', 'Lion'), old('by-sci', 'Something', { scientific: 'Panthera leo' })],
      [lion],
    );
    expect(match.byQid.get('Q140')).toBe('by-sci');
    expect(match.unmatched.map((u) => u.old.id)).toEqual(['by-name']);
  });

  it('lists an ambiguous name as unmatched, with its candidates', () => {
    const match = matchOldIds(
      [old('robin', 'Robin')],
      [taxon('Q10', 'Robin'), taxon('Q11', 'Robin')],
    );
    expect(match.unmatched).toEqual([{ old: old('robin', 'Robin'), candidates: ['Q10', 'Q11'] }]);
  });

  it('lists an old id with no taxon at all', () => {
    expect(
      matchOldIds([old('big-cat', 'Big cat', { kind: 'group' })], [lion]).unmatched,
    ).toHaveLength(1);
  });
});

describe('slug and idSuffix', () => {
  it('makes plain ascii slugs', () => {
    expect(slug("Rüppell's fox")).toBe('ruppells-fox');
    expect(slug('  Grévy’s Zebra (plains) ')).toBe('grevys-zebra-plains');
  });

  it('suffixes with the QID in base 36', () => {
    expect(idSuffix('Q140')).toBe('3w');
  });
});

describe('assignIds', () => {
  const a = taxon('Q100', 'Robin');
  const b = taxon('Q200', 'Robin');
  const c = taxon('Q300', 'Big cat');

  it('keeps old ids, then the previous build ids, and never changes them', () => {
    const ids = assignIds(
      [a, b],
      new Map([['Q200', 'robin']]),
      new Map([['Q100', 'european-robin']]),
      new Set(['robin']),
    );
    expect(ids.get('Q200')).toBe('robin');
    expect(ids.get('Q100')).toBe('european-robin');
  });

  it('gives the first (most popular) candidate the plain slug and suffixes a collision', () => {
    const ids = assignIds([a, b], new Map(), new Map(), new Set());
    expect(ids.get('Q100')).toBe('robin');
    expect(ids.get('Q200')).toBe(`robin-${idSuffix('Q200')}`);
  });

  it('never hands out a reserved id (an old id with no taxon)', () => {
    expect(assignIds([c], new Map(), new Map(), new Set(['big-cat'])).get('Q300')).toBe(
      `big-cat-${idSuffix('Q300')}`,
    );
  });

  it('drops a previous id that an old id now owns', () => {
    const ids = assignIds(
      [a, b],
      new Map([['Q200', 'robin']]),
      new Map([['Q100', 'robin']]),
      new Set(['robin']),
    );
    expect(ids.get('Q100')).toBe(`robin-${idSuffix('Q100')}`);
  });
});

describe('ids never move', () => {
  it('keeps an old id on the taxon the previous build gave it, over a better name match', () => {
    const before = taxon('Q10', 'Grey wolf', { scientific: 'Canis lupus' });
    const better = taxon('Q11', 'Wolf', { scientific: 'Canis lupus' });
    const match = matchOldIds(
      [old('wolf', 'Wolf', { scientific: 'Canis lupus' })],
      [better, before],
      new Map([['Q10', 'wolf']]),
    );
    expect(match.byQid.get('Q10')).toBe('wolf');
    expect(match.how.get('wolf')).toBe('previous');
  });

  it("never gives a gone taxon's id to another, nor reuses an old id a previous build misplaced", () => {
    const newcomer = taxon('Q20', 'Quoll');
    const moth = taxon('Q21', 'Shark moth');
    const ids = assignIds(
      [newcomer, moth],
      new Map(),
      // Q99 (gone, merged in Wikidata) had "quoll"; the moth once had "shark".
      new Map([
        ['Q99', 'quoll'],
        ['Q21', 'shark'],
      ]),
      new Set(['shark']),
    );
    expect(ids.get('Q20')).not.toBe('quoll');
    expect(ids.get('Q21')).toBe('shark-moth');
  });
});
