import { describe, expect, it } from 'vitest';
import { packAtlases, type PackItem } from './pack';

const item = (name: string, group: string, width: number, height: number): PackItem => ({
  name,
  group,
  width,
  height,
});

describe('packAtlases', () => {
  it('fills shelves left to right, tallest first, and never overlaps', () => {
    const items = [item('a', 't', 40, 10), item('b', 't', 40, 20), item('c', 't', 40, 10)];
    const { atlases, placed } = packAtlases(items, ['t'], 100);
    expect(atlases).toEqual([{ group: 't', width: 80, height: 30 }]);
    expect(placed.map((p) => [p.name, p.x, p.y])).toEqual([
      ['b', 0, 0],
      ['a', 40, 0],
      ['c', 0, 20],
    ]);
  });

  it('opens a new atlas when one is full, and keeps groups apart', () => {
    const items = [item('a', 'x', 60, 60), item('b', 'x', 60, 60), item('c', 'y', 10, 10)];
    const { atlases, placed } = packAtlases(items, ['x', 'y'], 100);
    expect(atlases.map((a) => a.group)).toEqual(['x', 'x', 'y']);
    expect(placed.find((p) => p.name === 'c')?.atlas).toBe(2);
  });

  it('refuses a sheet bigger than an atlas, or in no group', () => {
    expect(() => packAtlases([item('huge', 't', 200, 10)], ['t'], 100)).toThrow(/bigger/);
    expect(() => packAtlases([item('lost', 'z', 10, 10)], ['t'], 100)).toThrow(/no known group/);
  });
});
