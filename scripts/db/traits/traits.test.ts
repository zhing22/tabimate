import { describe, expect, it } from 'vitest';
import type { AnimalTraits } from '../../../src/core/types';
import type { DbRecord } from '../types';
import { colourTraits, type ColourEntry } from './colourBatches';
import { toContinents } from './continents';
import { renderCoverage } from './coverage';
import { bandLabels, resolveAll } from './resolveAll';
import { parseRules } from './rules';
import { sourcesFor, wikidataTraits } from './sources';

const record = (id: string, qid: string, extra: Partial<DbRecord> = {}): DbRecord => ({
  id,
  qid,
  kind: 'species',
  rank: 'species',
  scientific: null,
  display: id,
  aliases: [],
  parent: null,
  root: 'Aves',
  sitelinks: 1,
  extinct: false,
  ...extra,
});

describe('trait rules file', () => {
  it('reads rules keyed by QID, and fails on a value config/traits.ts does not allow', () => {
    const ok = '{ "Q5113": { "scientific": "Aves", "traits": { "legs": 2, "feathers": true } } }';
    expect(parseRules(ok, 'rules.json')).toEqual([
      { qid: 'Q5113', scientific: 'Aves', traits: { legs: 2, feathers: true } },
    ]);
    const bad = '{ "Q5113": { "scientific": "Aves", "traits": { "class": "dinosaur" } } }';
    expect(() => parseRules(bad, 'rules.json')).toThrow(/Q5113\.traits\.class/);
    expect(() => parseRules('{ "Aves": { "scientific": "Aves", "traits": {} } }', 'r')).toThrow(
      /QID/,
    );
  });
});

describe('sources', () => {
  it("takes Wikidata's status, and extinct only when marked or a living status says not", () => {
    expect(wikidataTraits({ iucn: 'VU', extinct: false })).toEqual({ iucn: 'VU', extinct: false });
    expect(wikidataTraits({ extinct: true })).toEqual({ extinct: true });
    expect(wikidataTraits({ extinct: false })).toEqual({});
  });

  it('lines up the sources a record has, most trusted first', () => {
    const r = record('barn-owl', 'Q1', { scientific: 'Tyto alba', iucn: 'LC' });
    const sources = sourcesFor(r, {
      elton: new Map([['tyto alba', { nocturnal: true }]]),
      ranges: new Map([['Q1', ['europe', 'africa']]]),
      gbif: new Map([['Q1', ['europe', 'asia']]]),
      colours: new Map([['barn-owl', { colours: ['white', 'brown'] }]]),
    });
    expect(sources.map((s) => s.source)).toEqual([
      'wikidata',
      'eltontraits',
      'wikidata-range',
      'gbif',
      'ai-draft',
    ]);
  });

  it('maps Wikidata continent items, each once', () => {
    expect(toContinents(['Q15', 'Q538', 'Q3960', 'Q999'])).toEqual(['africa', 'oceania']);
  });

  it('turns a drafted colour entry into traits, and an undrafted one into none', () => {
    const entry: ColourEntry = {
      id: 'x',
      qid: 'Q1',
      name: 'X',
      class: 'bird',
      summary: null,
      colours: ['blue'],
      pattern: null,
      blueSource: 'structural',
      source: 'ai-draft',
      reviewed: false,
    };
    expect(colourTraits(entry)).toEqual({ colours: ['blue'], blueSource: 'structural' });
    expect(colourTraits({ ...entry, source: null })).toBeNull();
  });
});

describe('resolveAll and the coverage report', () => {
  // Aves (Q5113) > Strigiformes (Q25222) > barn owl (Q1); a pigeon (Q2) straight under Aves.
  const parents = new Map([
    ['Q1', ['Q25222']],
    ['Q25222', ['Q5113']],
    ['Q2', ['Q5113']],
  ]);
  const rules = new Map<string, AnimalTraits>([
    ['Q5113', { class: 'bird', legs: 2 }],
    ['Q25222', { nocturnal: true }],
    ['Q999', { legs: 100 }],
  ]);
  const out = resolveAll({
    records: [
      record('pigeon', 'Q2', { sitelinks: 5 }),
      record('barn-owl', 'Q1', { sitelinks: 50 }),
    ],
    parents,
    rules,
    curated: new Map([['pigeon', { legs: 2, colours: ['grey'] }]]),
    sources: { elton: new Map(), ranges: new Map(), gbif: new Map(), colours: new Map() },
  });

  it('inherits rules, keeps curated first, and says where each trait came from', () => {
    const owl = out.lines.find((l) => l.id === 'barn-owl')!;
    expect(owl.traits).toEqual({ nocturnal: true, class: 'bird', legs: 2 });
    expect(owl.from).toEqual({ nocturnal: 'rule:Q25222', class: 'rule:Q5113', legs: 'rule:Q5113' });
    expect(out.lines.find((l) => l.id === 'pigeon')!.from.colours).toBe('curated');
    expect(out.unusedRules).toEqual(['Q999']);
  });

  it('reports coverage by band and class, and the rules that reach no animal', () => {
    const md = renderCoverage(out.rows, bandLabels(), {
      generated: '2026-11-27',
      unusedRules: out.unusedRules,
    });
    // Both are in the top band (config/dbTraits.ts DB_TRAITS.bands); the other bands are empty.
    expect(md).toContain('| legs | 2 (100%) | 100% | – | – | – |');
    expect(md).toContain('| colours | 1 (50%) | 50% | – | – | – |');
    expect(md).toContain('Aves (2)');
    expect(md).toContain('- Q999');
  });
});
