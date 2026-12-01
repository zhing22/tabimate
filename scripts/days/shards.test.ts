import { describe, expect, it } from 'vitest';
import { shardOf } from '../../src/core/shard';
import { buildShards } from './shards';
import { fixtureDb } from './fixtureDb';

const { animals: db } = fixtureDb();
const bundle = {
  prompts: [
    {
      answers: [
        { id: 'impala' },
        { id: 'lion' },
        { id: 'gone', display: 'Gone', kind: 'species', parent: 'antelope' },
      ],
    },
  ],
  animals: { impala: {}, lion: {}, gone: { archetype: 'antelope', emoji: '🦌' } },
};

describe('buildShards', () => {
  it('puts every bundled animal outside the catalogue in its shard, under its nearest catalogue group', () => {
    const shards = buildShards([bundle], db, new Set(['lion', 'antelope']), 4);
    const all = Object.assign({}, ...shards.values()) as Record<string, Record<string, unknown>>;
    expect(Object.keys(all).sort()).toEqual(['gone', 'impala']); // lion is in the catalogue
    expect(all.impala).toMatchObject({ display: 'Impala', kind: 'species', parent: 'antelope' });
    expect(shards.get(shardOf('impala', 4))).toHaveProperty('impala');
    // An animal the database no longer has keeps what its bundle said.
    expect(all.gone).toMatchObject({ display: 'Gone', parent: 'antelope', emoji: '🦌' });
  });
});
