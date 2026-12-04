import { describe, expect, it } from 'vitest';
import { BIOME_BORDER } from '@/config/scenery';
import { worldStateAt, gatewayX } from '../strip';
import { speck } from './dustPuff';
import { outfitAt, outfitOf } from './outfitAt';

describe('outfits along the strip', () => {
  it("wears each biome's outfit, swapping exactly at the gateway", () => {
    const gate = gatewayX(1); // Town to Grassland
    expect(outfitAt(worldStateAt(0))).toBe('town-cap');
    expect(outfitAt(worldStateAt(gate - 1))).toBe('town-cap');
    expect(outfitAt(worldStateAt(gate))).toBe('sun-hat');
    expect(outfitAt(worldStateAt(gate + BIOME_BORDER))).toBe('sun-hat');
    expect(outfitOf('snowy-peak')).toBe('parka');
  });
});

describe('the dust puff', () => {
  it('spreads out and rises, its specks shrinking', () => {
    const start = speck(0, 7, 0);
    const end = speck(0, 7, 1);
    expect(start).toMatchObject({ dx: -0, dy: -0, radius: 3 });
    expect(end.dx).toBeLessThan(0); // the first speck goes left
    expect(end.dy).toBeLessThan(0); // up
    expect(speck(6, 7, 1).dx).toBeGreaterThan(0); // the last goes right
    expect(end.radius).toBe(1);
  });
});
