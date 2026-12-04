import { describe, expect, it } from 'vitest';
import { BIOMES } from '@/config/biomes';
import { COSMETICS } from '@/config/cosmetics';
import { OUTFITS } from '@/config/outfits';
import { PLAYER_SIZE } from '@/config/render';
import { PLAYER_WALK_FRAMES } from '../sprites/playerArt';
import { composeTraveller, HAT_ROWS } from './compose';
import { OUTFIT_ART } from './outfitArt';

describe('the traveller in each outfit', () => {
  it('gives every biome a distinct outfit, every frame the full 16 x 24, every key a colour', () => {
    expect(new Set(BIOMES.map((b) => b.outfit)).size).toBe(BIOMES.length);
    for (const { id } of OUTFITS) {
      const { frames, colours } = composeTraveller(
        id,
        COSMETICS.map((c) => c.id),
      );
      expect(frames).toHaveLength(PLAYER_WALK_FRAMES.length);
      for (const frame of frames) {
        expect(frame).toHaveLength(PLAYER_SIZE.height);
        for (const row of frame) {
          expect(row, id).toHaveLength(PLAYER_SIZE.width);
          for (const key of row.replace(/\./g, ''))
            expect(colours[key], `${id} ${key}`).toBeDefined();
        }
      }
    }
  });

  it('puts the hat over the top rows and keeps the walk in the legs', () => {
    const { frames } = composeTraveller('parka');
    expect(frames[0]!.slice(0, HAT_ROWS)).toEqual(OUTFIT_ART.parka.hat);
    expect(frames[1]!.slice(-3)).toEqual(PLAYER_WALK_FRAMES[1]!.slice(-3));
    expect(frames[1]).not.toEqual(frames[0]);
  });

  it('adds a cosmetic on its layer, and only when unlocked', () => {
    const plain = composeTraveller('ranger');
    const starred = composeTraveller('ranger', ['jackpot-star']);
    expect(starred.frames[0]![2]![11]).toBe('G');
    expect(plain.frames[0]![2]![11]).not.toBe('G');
    expect(starred.colours.G).toBe('#fbf236');
  });
});

describe('the Town outfit', () => {
  it('is the traveller the loading kit draws before any JS (scripts/build-loading-kit.ts)', () => {
    expect(composeTraveller('town-cap').frames).toEqual(PLAYER_WALK_FRAMES);
  });
});
