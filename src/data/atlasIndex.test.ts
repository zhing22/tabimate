import { describe, expect, it } from 'vitest';
import { readAtlasIndex } from './atlasIndex';

const index = (sheet: Record<string, unknown> = {}) => ({
  atlases: [
    { file: 'assets/atlas/placeholder-0.abc.png', tier: 'placeholder', width: 96, height: 48 },
  ],
  sheets: {
    bear: {
      atlas: 0,
      x: 0,
      y: 24,
      frameWidth: 24,
      frameHeight: 24,
      frames: 4,
      tags: { walk: { from: 0, to: 3, fps: 8 } },
      tier: 'placeholder',
      ...sheet,
    },
  },
});

describe('readAtlasIndex', () => {
  it('reads each atlas and where each sheet lies in one, with its tags', () => {
    const read = readAtlasIndex(index());
    expect(read.atlases[0]?.file).toBe('assets/atlas/placeholder-0.abc.png');
    expect(read.sheets.get('bear')).toMatchObject({ atlas: 0, y: 24, frames: 4 });
    expect(read.sheets.get('bear')?.tags.walk).toEqual({ from: 0, to: 3, fps: 8 });
  });

  it.each<[string, Record<string, unknown>]>([
    ['an atlas that is not there', { atlas: 1 }],
    ['frames past the atlas edge', { frames: 5 }],
    ['a row below the atlas', { y: 30 }],
    ['a tag past the last frame', { tags: { walk: { from: 0, to: 4, fps: 8 } } }],
    ['an unknown tier', { tier: 'gold' }],
    ['a frame width of 0', { frameWidth: 0 }],
    ['a frame height of 0', { frameHeight: 0 }],
    ['no frames', { frames: 0 }],
  ])('refuses %s', (_name, sheet) => {
    expect(() => readAtlasIndex(index(sheet))).toThrow(/sheets\.bear/);
  });
});

describe('readAtlasIndex, the whole file', () => {
  it('refuses an index without its atlases or sheets', () => {
    expect(() => readAtlasIndex({ sheets: {} })).toThrow(/atlases/);
    expect(() => readAtlasIndex({ atlases: [] })).toThrow(/sheets/);
    expect(() =>
      readAtlasIndex({
        atlases: [{ file: 'a.png', tier: 'gold', width: 1, height: 1 }],
        sheets: {},
      }),
    ).toThrow(/tier/);
  });
});
