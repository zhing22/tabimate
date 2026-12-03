import { describe, expect, it } from 'vitest';
import type { DbRecord } from '../db/types';
import { archetypeResolver } from './archetypeOf';

const record = (id: string, parent: string | null, extra: Partial<DbRecord> = {}): DbRecord => ({
  id,
  qid: `Q${id}`,
  kind: 'species',
  rank: 'species',
  scientific: null,
  display: id,
  aliases: [],
  parent,
  root: 'Insecta',
  sitelinks: 1,
  extinct: false,
  class: 'insect',
  ...extra,
});

describe('archetypeResolver', () => {
  const records = [
    record('moths', null, { kind: 'group', rank: 'order', scientific: 'Lepidoptera' }),
    record('luna-moth', 'moths'),
    record('beetles', null, { kind: 'group' }),
    record('stag-beetle', 'beetles'),
    record('fly', null),
  ];
  const curated = { beetles: { archetype: 'beetle', palette: 'stag' } };
  const file = { taxa: new Map([['Lepidoptera', 'butterfly']]), palettes: new Map() };
  const archetypeOf = archetypeResolver(records, curated, file);

  it("resolves like the compiler: a mapped taxon, a hand-set ancestor, else the class's sheet", () => {
    expect(archetypeOf('luna-moth')).toBe('butterfly');
    expect(archetypeOf('stag-beetle')).toBe('beetle');
    expect(archetypeOf('fly')).toBe('insect');
    expect(archetypeOf('unknown')).toBe('animal');
  });
});
