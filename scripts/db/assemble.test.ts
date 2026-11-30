import { describe, expect, it } from 'vitest';
import type { DbRoot } from '../../src/config/db';
import { assemble } from './assemble';
import type { TaxonRow } from './queries';
import { renderReport } from './report';

const SPECIES = 'Q7432';
const GENUS = 'Q34740';
const FAMILY = 'Q35409';
const ORDER = 'Q36602';

const row = (qid: string, extra: Partial<TaxonRow>): TaxonRow => ({
  qid,
  scientific: null,
  rank: SPECIES,
  label: null,
  commonNames: [],
  parents: [],
  sitelinks: 1,
  enwiki: null,
  iucn: null,
  unknownStatuses: [],
  extinct: false,
  ...extra,
});

const roots: DbRoot[] = [{ qid: 'Q7377', name: 'Mammalia', class: 'mammal' }];
const rows = [
  row('Q7377', { scientific: 'Mammalia', rank: 'Q37517', label: 'mammal', sitelinks: 300 }),
  row('Q25306', { scientific: 'Carnivora', rank: ORDER, label: 'Carnivora', parents: ['Q999'] }),
  row('Q25265', {
    scientific: 'Felidae',
    rank: FAMILY,
    label: 'Felidae',
    commonNames: ['cats'],
    parents: ['Q25306'],
  }),
  row('Q127960', { scientific: 'Panthera', rank: GENUS, label: 'Panthera', parents: ['Q25265'] }),
  row('Q140', {
    scientific: 'Panthera leo',
    label: 'lion',
    parents: ['Q127960'],
    sitelinks: 300,
    enwiki: 'Lion',
    iucn: 'VU',
  }),
  row('Q19939', {
    scientific: 'Panthera tigris',
    label: 'tiger',
    parents: ['Q127960'],
    sitelinks: 250,
  }),
  row('Q1', {
    scientific: 'Felis silvestris',
    label: 'Felis silvestris',
    commonNames: ['wildcat', 'Wild Cat'],
    parents: ['Q25265'],
  }),
  row('Q2', {
    scientific: 'Felis lybica',
    label: null,
    commonNames: ['wildcat'],
    parents: ['Q25265'],
    extinct: true,
  }),
  row('Q3', { scientific: 'Felis nameless', label: 'Felis nameless', parents: ['Q25265'] }),
];

const build = (extra: Partial<Parameters<typeof assemble>[0]> = {}) =>
  assemble({
    fetched: {
      rows: new Map(rows.map((r) => [r.qid, r])),
      rootOfOrder: new Map([['Q25306', 'Q7377']]),
      skipped: [],
    },
    roots,
    pageviews: new Map([['Lion', 5000]]),
    olds: [
      { id: 'lion', display: 'Lion', kind: 'species', qid: null, scientific: 'Panthera leo' },
      { id: 'big-cat', display: 'Big cat', kind: 'group', qid: null, scientific: null },
    ],
    previousIds: new Map([['Q19939', 'tiger-old']]),
    previousAmbiguous: { wildcat: { taxa: [], use: 'Q1' } },
    ...extra,
  });

describe('assemble (fixture rows)', () => {
  const { records, ambiguous, oldMatch, dropped } = build();
  const byQid = new Map(records.map((r) => [r.qid, r]));

  it('keeps named species and named groups only', () => {
    expect([...byQid.keys()].sort()).toEqual(['Q1', 'Q140', 'Q19939', 'Q2', 'Q25265', 'Q7377']);
  });

  it('keeps old and previous ids and hangs species on their nearest named group', () => {
    expect(byQid.get('Q140')).toMatchObject({
      id: 'lion',
      parent: 'cats',
      root: 'Mammalia',
      class: 'mammal',
    });
    expect(byQid.get('Q19939')?.id).toBe('tiger-old');
    expect(byQid.get('Q25265')).toMatchObject({ parent: 'mammal', representative: 'lion' });
  });

  it('records shared names, keeping a resolution, and lists unmatched old ids', () => {
    expect(ambiguous.wildcat).toEqual({
      taxa: [
        { qid: 'Q1', scientific: 'Felis silvestris' },
        { qid: 'Q2', scientific: 'Felis lybica' },
      ],
      use: 'Q1',
    });
    expect(byQid.get('Q1')?.aliases).toContain('Felis silvestris');
    expect(byQid.get('Q2')?.extinct).toBe(true);
    expect(oldMatch.unmatched.map((u) => u.old.id)).toEqual(['big-cat']);
  });

  it('carries popularity and status', () => {
    expect(byQid.get('Q140')).toMatchObject({
      pageviews: 5000,
      sitelinks: 300,
      iucn: 'VU',
      wiki: 'https://en.wikipedia.org/wiki/Lion',
    });
  });

  it('renders a report naming what needs a person', () => {
    const md = renderReport({
      records,
      oldMatch,
      ambiguous,
      dropped,
      unknownStatuses: new Map([['Q158862', 1]]),
      drift: [{ id: 'lion', field: 'palette' }],
      nameFlags: [],
      excluded: 0,
      skipped: [],
      generated: '2026-11-26',
      pageviews: false,
    });
    expect(md).toContain('`big-cat`');
    expect(md).toContain('| Mammalia |');
  });
});

describe('assemble: exclusions and pinned ids', () => {
  it('leaves out an excluded taxon and everything below it', () => {
    const { records, excluded } = build({ exclude: ['Q127960'] });
    expect(records.map((r) => r.qid)).not.toContain('Q140');
    expect(records.map((r) => r.qid)).not.toContain('Q19939');
    expect(excluded).toBe(2);
  });

  it('gives a pinned taxon its curated id over any match, and keeps the old id it replaces reserved', () => {
    const { records } = build({ pinned: new Map([['Q140', 'african-lion']]) });
    expect(records.find((r) => r.qid === 'Q140')?.id).toBe('african-lion');
    expect(records.map((r) => r.id)).not.toContain('lion');
  });
});
