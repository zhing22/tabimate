// Background wildlife (v3 Step 11): animals going about their day in each
// biome's far and mid layers, a registry per biome. Drawn smaller, in the
// biome's own muted colours with no outline, above the walk line (never in the
// party's lane). Where they stand is seeded by the date, so everyone sees the
// same animals; now and then a slot shows one of today's answers instead.
// With reduced motion only the still ones (perch, graze, standing) show.
import type { BiomeId } from './biomes';

export type AmbientBehaviour = 'fly-across' | 'graze' | 'perch' | 'swim';
export type AmbientLayer = 'far' | 'mid';

export interface AmbientDef {
  /** A sheet in the sprite atlases. */
  readonly archetype: string;
  readonly layer: AmbientLayer;
  readonly behaviour: AmbientBehaviour;
  /** 0..1: how likely a slot of its layer holds one. */
  readonly frequency: number;
}

export const AMBIENT: Readonly<Record<BiomeId, readonly AmbientDef[]>> = {
  town: [
    { archetype: 'songbird', layer: 'far', behaviour: 'fly-across', frequency: 0.3 },
    { archetype: 'squirrel', layer: 'mid', behaviour: 'graze', frequency: 0.2 },
  ],
  grassland: [
    { archetype: 'eagle', layer: 'far', behaviour: 'fly-across', frequency: 0.2 },
    { archetype: 'antelope', layer: 'mid', behaviour: 'graze', frequency: 0.35 },
    { archetype: 'hare', layer: 'mid', behaviour: 'graze', frequency: 0.2 },
  ],
  forest: [
    { archetype: 'songbird', layer: 'far', behaviour: 'fly-across', frequency: 0.25 },
    { archetype: 'deer', layer: 'mid', behaviour: 'graze', frequency: 0.3 },
    { archetype: 'owl', layer: 'mid', behaviour: 'perch', frequency: 0.15 },
  ],
  'rocky-hills': [
    { archetype: 'eagle', layer: 'far', behaviour: 'fly-across', frequency: 0.3 },
    { archetype: 'hoofed', layer: 'mid', behaviour: 'graze', frequency: 0.3 },
  ],
  rainforest: [
    { archetype: 'macaw', layer: 'far', behaviour: 'fly-across', frequency: 0.3 },
    { archetype: 'toucan', layer: 'mid', behaviour: 'perch', frequency: 0.25 },
    { archetype: 'howler', layer: 'mid', behaviour: 'perch', frequency: 0.2 },
  ],
  wetland: [
    { archetype: 'crane', layer: 'far', behaviour: 'fly-across', frequency: 0.25 },
    { archetype: 'heron', layer: 'mid', behaviour: 'graze', frequency: 0.3 },
    { archetype: 'duck', layer: 'mid', behaviour: 'swim', frequency: 0.3 },
  ],
  'snowy-peak': [
    { archetype: 'eagle', layer: 'far', behaviour: 'fly-across', frequency: 0.2 },
    { archetype: 'snowshoe-hare', layer: 'mid', behaviour: 'graze', frequency: 0.25 },
  ],
};

export const AMBIENT_TUNING = {
  /** Layer px between two places a creature may be. */
  slotPx: 96,
  /** Drawn at this scale of their sheet: smaller, so they read as far away. */
  scale: { far: 0.5, mid: 0.75 },
  /**
   * Feet this many px above the walk line (fliers higher again by flyHeight):
   * mid creatures stand clear of the party's heads, so none reads as in its lane.
   */
  lift: { far: 40, mid: 26 },
  flyHeight: 26,
  /** How far towards the sky colour their colours are mixed: lower contrast. */
  fade: 0.45,
  /** How often a slot shows one of today's answers instead. */
  todayChance: 0.12,
  /** Layer px per second for a flier, a grazer's stroll and a swimmer. */
  speed: { fly: 22, graze: 3, swim: 5 },
  /** How far a grazer strolls or a swimmer paddles either way, px. */
  roam: { graze: 6, swim: 10 },
} as const;
