// Landmarks along the journey (v3 Step 11): a registry, so a new landmark is a
// new entry. Each stands at the world position its score maps to (base score,
// before the encounter multiplier: core/journey.ts distanceFor), on one of the
// scenery's layers, inside its biome. The results and the share text name the
// last one passed ("Reached the Old windmill · 185"). Placeholders are drawn
// in code (scene/landmarks/); `art` names the PNG that replaces one when it
// exists (public/assets/scenery/landmarks/<art>.png, art/README.md Art specs).
import type { BiomeId } from './biomes';

/** The scenery layer a landmark stands on: it moves with that layer's parallax. */
export type LandmarkLayer = 'far' | 'mid' | 'ground';

export interface LandmarkDef {
  readonly id: string;
  readonly name: string;
  /** The base score whose position it stands at (inside its biome, never on a border's middle). */
  readonly score: number;
  readonly biome: BiomeId;
  readonly layer: LandmarkLayer;
  /** The art id: a PNG of that name replaces the code-drawn placeholder. */
  readonly art: string;
}

/** In journey order. A test checks each sits inside its biome's scores. */
export const LANDMARKS = [
  {
    id: 'town-fountain',
    name: 'Town fountain',
    score: 10,
    biome: 'town',
    layer: 'ground',
    art: 'town-fountain',
  },
  {
    id: 'old-windmill',
    name: 'Old windmill',
    score: 35,
    biome: 'town',
    layer: 'mid',
    art: 'old-windmill',
  },
  {
    id: 'hay-meadow',
    name: 'Hay meadow',
    score: 75,
    biome: 'grassland',
    layer: 'ground',
    art: 'hay-meadow',
  },
  {
    id: 'lookout-tower',
    name: 'Lookout tower',
    score: 105,
    biome: 'grassland',
    layer: 'mid',
    art: 'lookout-tower',
  },
  {
    id: 'ranger-hut',
    name: 'Ranger hut',
    score: 150,
    biome: 'forest',
    layer: 'ground',
    art: 'ranger-hut',
  },
  {
    id: 'great-oak',
    name: 'Great oak',
    score: 180,
    biome: 'forest',
    layer: 'mid',
    art: 'great-oak',
  },
  {
    id: 'stone-arch',
    name: 'Stone arch',
    score: 240,
    biome: 'rocky-hills',
    layer: 'ground',
    art: 'stone-arch',
  },
  {
    id: 'eagle-crag',
    name: 'Eagle crag',
    score: 275,
    biome: 'rocky-hills',
    layer: 'far',
    art: 'eagle-crag',
  },
  {
    id: 'hidden-waterfall',
    name: 'Hidden waterfall',
    score: 340,
    biome: 'rainforest',
    layer: 'mid',
    art: 'hidden-waterfall',
  },
  {
    id: 'vine-temple',
    name: 'Vine temple',
    score: 390,
    biome: 'rainforest',
    layer: 'ground',
    art: 'vine-temple',
  },
  {
    id: 'heron-boardwalk',
    name: 'Heron boardwalk',
    score: 470,
    biome: 'wetland',
    layer: 'ground',
    art: 'heron-boardwalk',
  },
  {
    id: 'base-camp',
    name: 'Base camp',
    score: 600,
    biome: 'snowy-peak',
    layer: 'ground',
    art: 'base-camp',
  },
  {
    id: 'summit-cairn',
    name: 'Summit cairn',
    score: 680,
    biome: 'snowy-peak',
    layer: 'mid',
    art: 'summit-cairn',
  },
] as const satisfies readonly LandmarkDef[];

export type LandmarkId = (typeof LANDMARKS)[number]['id'];
