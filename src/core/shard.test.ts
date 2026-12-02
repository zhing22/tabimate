import { describe, expect, it } from 'vitest';
import { hashId, nameFileKey, namePrefix, shardOf } from './shard';

describe('shardOf', () => {
  it('is stable and spreads ids over every shard', () => {
    expect(hashId('tiger')).toBe(hashId('tiger'));
    expect(hashId('')).toBe(0x811c9dc5);
    expect(shardOf('tiger', 160)).toBe(hashId('tiger') % 160);
    const used = new Set(Array.from({ length: 5000 }, (_, i) => shardOf(`animal-${i}`, 160)));
    expect(used.size).toBe(160);
  });
});

describe('namePrefix', () => {
  it('is the first two letters, anything else as _', () => {
    expect(namePrefix('red panda')).toBe('re');
    expect(namePrefix('x ray tetra')).toBe('x_');
    expect(namePrefix('a')).toBe('a_');
  });
});

describe('nameFileKey', () => {
  it('keeps a prefix, but not one Windows reserves as a device', () => {
    expect(nameFileKey('ca')).toBe('ca');
    expect(nameFileKey('cat')).toBe('cat');
    expect(['con', 'prn', 'aux', 'nul', 'com1', 'lpt9'].map(nameFileKey)).toEqual([
      'con_',
      'prn_',
      'aux_',
      'nul_',
      'com1_',
      'lpt9_',
    ]);
  });
});
