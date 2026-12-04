// A background animal's colours (v3 Step 11): its biome's ground and accent,
// mixed towards the sky by AMBIENT_TUNING.fade, so it reads as far away and
// never competes with the party; no outline (the outline slot takes the
// body colour) and soft eyes.
import { AMBIENT_TUNING } from '@/config/ambient';
import { paletteOf, type BiomeId } from '@/config/biomes';
import type { Palette } from '@/config/render';
import { darken, lighten, mix } from '../colour';

export function mutedPalette(biome: BiomeId): Palette {
  const { ground, accent, skyBottom } = paletteOf(biome);
  const fade = (hex: Parameters<typeof mix>[0]) => mix(hex, skyBottom, AMBIENT_TUNING.fade);
  const body = fade(darken(ground, 0.3));
  const shadow = fade(darken(ground, 0.5));
  return [body, body, shadow, fade(lighten(ground, 0.05)), fade(accent), shadow];
}
