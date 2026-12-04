import { describe, expect, it } from 'vitest';
import { BIOMES } from '@/config/biomes';
import { contrastRatio } from '../sprites/paletteUtils';
import { mutedPalette } from './mutedPalette';

describe('mutedPalette', () => {
  it('has no outline and stays soft against its own sky, in every biome', () => {
    for (const biome of BIOMES) {
      const p = mutedPalette(biome.id);
      expect(p).toHaveLength(6);
      expect(p[0], biome.id).toBe(p[1]); // the outline slot is the body: no outline
      expect(contrastRatio(p[1], biome.palette.skyBottom), biome.id).toBeLessThan(4.5);
    }
  });
});
