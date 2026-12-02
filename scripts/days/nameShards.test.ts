import { describe, expect, it } from 'vitest';
import { NAME_SPLIT_KEY } from '../../src/core/shard';
import { buildNameShards } from './nameShards';
import { fixtureDb } from './fixtureDb';

const { animals: db } = fixtureDb();

describe('buildNameShards', () => {
  it('maps every normalized name to its display, by its first two letters', () => {
    const shards = buildNameShards(db);
    expect(shards.get('ti')).toMatchObject({ tiger: 'Tiger' });
    // Aliases too, normalized as the matcher reads them (plurals folded).
    expect(shards.get('ki')).toMatchObject({ 'king of beast': 'Lion' });
  });

  it('leaves out the animals a prompt matched but the cap cut', () => {
    const shards = buildNameShards(db, new Set(['tiger']));
    expect(shards.get('ti')?.['tiger']).toBeUndefined();
  });

  it('splits a file too big for its budget by one more letter', () => {
    const shards = buildNameShards(db, new Set(), (json) => json.includes('"gemsbok"'));
    expect(shards.get('ge')).toEqual({ [NAME_SPLIT_KEY]: true });
    expect(shards.get('gem')).toEqual({ gemsbok: 'Gemsbok' });
    expect(shards.get('ti')).toMatchObject({ tiger: 'Tiger' }); // the others stay as they were
  });
});
