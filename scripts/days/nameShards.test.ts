import { describe, expect, it } from 'vitest';
import { buildNameShards } from './nameShards';
import { fixtureDb } from './fixtureDb';

describe('buildNameShards', () => {
  it('maps every normalized name to its display, by its first two letters', () => {
    const shards = buildNameShards(fixtureDb().animals);
    expect(shards.get('ti')).toMatchObject({ tiger: 'Tiger' });
    // Aliases too, normalized as the matcher reads them (plurals folded).
    expect(shards.get('ki')).toMatchObject({ 'king of beast': 'Lion' });
  });
});
