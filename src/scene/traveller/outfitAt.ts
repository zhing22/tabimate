// Which outfit the traveller wears at a place on the strip (v3 Step 11): the
// outfit of the biome mostly in view, which switches exactly at a biome's
// gateway (strip.ts dominantBiome), so the swap happens under the gateway.
import { BIOMES, type BiomeId } from '@/config/biomes';
import type { OutfitId } from '@/config/outfits';
import { dominantBiome, type WorldState } from '../strip';

const BY_BIOME = new Map<BiomeId, OutfitId>(BIOMES.map((b) => [b.id, b.outfit]));

export const outfitOf = (biome: BiomeId): OutfitId => BY_BIOME.get(biome) ?? BIOMES[0].outfit;

export const outfitAt = (state: WorldState): OutfitId => outfitOf(dominantBiome(state));
