// Achievement cosmetics (v3 Step 11): each unlocked achievement in this
// registry adds a small piece to the traveller, on the hat or the outfit layer
// (scene/traveller/cosmetics.ts draws it), worn with every biome's outfit.
export const COSMETICS = [
  { id: 'jackpot-star', achievement: 'first-jackpot', layer: 'hat', name: 'Gold star pin' },
  { id: 'trail-feather', achievement: 'streak-7', layer: 'hat', name: 'Trail feather' },
  { id: 'friend-badge', achievement: 'first-befriend', layer: 'outfit', name: 'Friendship badge' },
] as const;

export type CosmeticId = (typeof COSMETICS)[number]['id'];
export type CosmeticLayer = (typeof COSMETICS)[number]['layer'];

/** The cosmetics the unlocked achievements give, in registry order. */
export const cosmeticsFor = (unlocked: Iterable<string>): CosmeticId[] => {
  const have = new Set(unlocked);
  return COSMETICS.filter((c) => have.has(c.achievement)).map((c) => c.id);
};
