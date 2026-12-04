// The traveller's outfits (v3 Step 11): one per biome (config/biomes.ts names
// it), worn from that biome's gateway on. Each is three layers sharing the
// walk frames (scene/traveller/): the body, the outfit (colours and details)
// and the hat. Achievement cosmetics (config/cosmetics.ts) go on the same layers.
export const OUTFITS = [
  { id: 'town-cap', name: 'Town cap' },
  { id: 'sun-hat', name: 'Sun hat' },
  { id: 'ranger', name: 'Ranger jacket' },
  { id: 'climbing-gear', name: 'Climbing gear' },
  { id: 'poncho', name: 'Rain poncho' },
  { id: 'waders', name: 'Waders' },
  { id: 'parka', name: 'Snow parka' },
] as const;

export type OutfitId = (typeof OUTFITS)[number]['id'];

/** How the traveller walks, and the dust puff when an outfit changes at a gateway. */
export const TRAVELLER = {
  walkFps: 8,
  puffMs: 450,
  puffParticles: 7,
} as const;
