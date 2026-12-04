// The scenery's settings: the parallax layers and props every biome shares,
// the results snapshot's crop, the blended border between biomes, and the
// optional real scenery art (moved out of render.ts in v3 Step 11).
import { GROUND_Y } from './render';

/** Width of the far and mid layers; they repeat left to right. */
export const LAYER_WIDTH = 320;

export interface LayerSpec {
  readonly width: number;
  readonly height: number;
  /** Top edge, native px from the top of the scene. */
  readonly y: number;
  /** How far the layer moves per pixel the camera moves: 0 fixed, 1 with the ground. */
  readonly parallax: number;
}

/** Same horizon and walk line in every biome (Art specs: biome layers). */
export const LAYERS = {
  far: { width: LAYER_WIDTH, height: 90, y: GROUND_Y - 90, parallax: 0.2 },
  mid: { width: LAYER_WIDTH, height: 110, y: GROUND_Y - 110, parallax: 0.5 },
  ground: { width: 32, height: 40, y: GROUND_Y - 10, parallax: 1 },
} as const satisfies Record<string, LayerSpec>;

/** Props stand on the ground a little behind the walk line. */
export const PROP_BASE_Y = GROUND_Y - 3;

/**
 * The results line-up's snapshot of a biome (native px): from row `top` down to
 * `groundBelow` rows under the walk line. A high camera: it shows the treetops
 * or hills and the path, and only a strip of the empty ground below it.
 * `width` is wider than any line-up box at its scale (the sheet and panel are
 * at most ~600 px; the line-up draws 2 px per pixel), so the scenery fills the
 * whole box, centred, with no gaps at the sides; the share image crops it.
 */
export const BACKDROP = { top: 78, groundBelow: 12, width: 320 } as const;

/** The snapshot's height, and where its walk line is (rows from its top). */
export const BACKDROP_HEIGHT = GROUND_Y + BACKDROP.groundBelow - BACKDROP.top;
export const BACKDROP_GROUND_Y = GROUND_Y - BACKDROP.top;

/**
 * The blended stretch before each biome's start: the scenery shifts from one
 * biome to the next across it (scene/strip.ts worldStateAt).
 */
export const BIOME_BORDER = 320;

/** The scenery layers in each biome's order (scene/biomes: far, mid, ground), by name. */
export const SCENERY_LAYERS = ['far', 'mid', 'ground'] as const;
export type SceneryLayer = (typeof SCENERY_LAYERS)[number];

/**
 * Real scenery art (v3 Step 11): PNGs that replace code-drawn placeholders,
 * listed by path in `manifest` (so the game never asks for art that isn't
 * there): biomes/<biome>/<far|mid|ground>, borders/<from>-<to>/<ground|gateway>,
 * landmarks/<art>, each at its placeholder's size (art/README.md Art specs).
 */
export const SCENERY_ART = {
  dir: 'assets/scenery',
  manifest: 'assets/scenery/manifest.json',
} as const;
