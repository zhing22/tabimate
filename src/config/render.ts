// The scene's pixel grid. Everything is drawn at this native size and scaled
// up by a whole number of device pixels, so pixels stay crisp on every screen.
import type { SizeClass } from './animals';
import type { HexColour } from './colour';
import { PROMPTS_PER_DAY } from './game';

/** Scene height in native pixels, on every screen. Wider screens see more world. */
export const NATIVE_HEIGHT = 180;

/**
 * Widest world view drawn (native px). The canvas buffer is this wide and never
 * resized; a scene area wider than this at its scale is framed (SCENE_FRAME).
 */
export const MAX_VISIBLE_WIDTH = 640;

/** The walk line: characters' feet rest here. */
export const GROUND_Y = 150;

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
 * Path distance between one follower and the next (native px): a large (24 px)
 * animal plus a few pixels of space, so the party reads as separate animals.
 */
export const FOLLOWER_SPACING = 28;

/** Each follower steps this much later than the one in front (seconds into the walk). */
export const FOLLOWER_STEP_OFFSET_S = 0.13;

export const SIZE_PX: Readonly<Record<SizeClass, number>> = { S: 12, M: 16, L: 24 };

export const PLAYER_SIZE = { width: 16, height: 24 } as const;

/** Native px kept clear at each end of the party when the camera frames it. */
export const PARTY_MARGIN = 4;

/**
 * The narrowest world the scene shows (native px): the traveller and a full
 * day's followers (one per prompt) at FOLLOWER_SPACING, with a margin each end.
 * The scene's scale is the largest whole number that keeps this much in view.
 */
export const PARTY_MIN_WIDTH =
  PLAYER_SIZE.width + PROMPTS_PER_DAY * FOLLOWER_SPACING + 2 * PARTY_MARGIN;

/**
 * Fitting the scene to its area (scene/viewport.ts): rows left over above and
 * below the 180-row scene are sky and ground, skyShare of them above.
 */
export const SCENE_FIT = { skyShare: 0.75 } as const;

/**
 * Where the scene area is wider than MAX_VISIBLE_WIDTH at its scale, the scene
 * is drawn in a frame (per-biome style, BIOMES[].frame) on a dim backdrop:
 * border thickness and the gap around it, in CSS px.
 */
export const SCENE_FRAME = { borderPx: 12, gapPx: 16 } as const;

/**
 * The camera frames the whole party (traveller and followers). As the party
 * grows it eases to the new framing at this rate (fraction per second, per unit);
 * with reduced motion it cuts.
 */
export const CAMERA = { easePerS: 4 } as const;

/**
 * The walk after an answer: at least WALK.speed px/s, sped up so no walk takes
 * longer than maxS (a CR answer walks 800 px), and never shorter than minS.
 * With reduced motion there is no walk: the party is placed at once (a cut).
 */
export const WALK = { speed: 160, minS: 0.5, maxS: 4.5 } as const;

/** Each miss since the last hit leaves its footprints this far past the last. */
export const FOOTPRINT_STEP = 6;

/**
 * The blended stretch before each biome's start: the scenery shifts from one
 * biome to the next across it (scene/strip.ts worldStateAt).
 */
export const BIOME_BORDER = 320;

/**
 * The biome's title card, shown as the player passes the middle of its border:
 * fades in and out over totalMs, a paper card `top` px from the scene's top,
 * text at textSize with `pad` px around it.
 */
export const TITLE_CARD = {
  fadeMs: 300,
  totalMs: 2_000,
  top: 10,
  pad: 4,
  textSize: 10,
  ink: '#2b2134',
  paper: '#f6e8c8',
} as const;

/** A new follower pops in over this long. */
export const POP_IN_MS = 350;

/** Wait this long after the last resize before re-laying out the canvas. */
export const RESIZE_DEBOUNCE_MS = 150;

/**
 * Sprite sheets are drawn only in these key colours (plus transparency), in
 * slot order; each animal's palette replaces them. Pure, easy-to-pick colours
 * so artists can't hit one by accident.
 */
export const TEMPLATE_KEYS = [
  '#000000', // 0 outline
  '#ff0000', // 1 base body
  '#00ff00', // 2 shadow
  '#0000ff', // 3 highlight
  '#ffff00', // 4 accent (stripes, spots, beak, mane)
  '#ff00ff', // 5 eyes and detail
] as const satisfies readonly HexColour[];

export const PALETTE_SLOTS = 6;

/** Six colours in TEMPLATE_KEYS slot order. */
export type Palette = readonly [
  outline: HexColour,
  base: HexColour,
  shadow: HexColour,
  highlight: HexColour,
  accent: HexColour,
  eye: HexColour,
];

/** An animal's colours (animals.json): palette names from palettes.json. */
export interface AnimalArt {
  readonly palette: string;
  readonly shinyPalette?: string;
  /** Per-slot tweaks on top of the palette, e.g. { "5": "#3a7d44" } for green eyes. */
  readonly paletteOverride?: Readonly<Partial<Record<number, HexColour>>>;
}

/** Which sprites the scene draws: pixel sheets (falling back to emoji), or emoji only. */
export const SPRITE_SOURCE: 'pixel' | 'emoji' = 'pixel';

/** How long a blink shows its eyes-closed frame. */
export const BLINK_MS = 140;

/**
 * The scene prepares every possible answer's sprites up front when a day has
 * at most this many animals (an older day: about 30). A compiled day (v3
 * Step 6) can have thousands, so it prepares each one as it is answered
 * (scene/spriteLoads.ts), during its reveal.
 */
export const SPRITE_PRELOAD_MAX = 300;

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
