import type { AmbientLayer } from '@/config/ambient';
import type { BiomeId } from '@/config/biomes';
import type { BiomeArtSprites } from './biomes/load';
import type { BorderSprites } from './borders/load';
import { createBorderDrawer } from './borders/draw';
import type { BorderKey } from './borders/registry';
import { createLayerDrawer } from './drawLayers';
import { createPropDrawer } from './drawProps';
import { createLandmarkDrawer } from './landmarks/draw';
import type { LandmarkSprite } from './landmarks/load';
import { createSkyMix, type Rgb } from './skyMix';
import type { Tint } from './sky/skyLook';
import { createSkyTinter } from './sky/tintSky';
import type { WorldState } from './strip';

export type { Rgb } from './skyMix';

/** A painted piece: its Kaplay sprite name, and the canvas it was painted on. */
export interface Piece {
  readonly sprite: string;
  readonly canvas: HTMLCanvasElement;
}

/**
 * Where scenery is drawn: Kaplay for the live scene (renderer.ts), a 2D canvas
 * for the results snapshot (backdrop.ts). The scenery logic is written once.
 */
export interface SceneryBackend {
  image(piece: Piece, x: number, y: number, opacity: number): void;
  /** The sky, top colour to bottom colour, across `width`. */
  sky(top: Rgb, bottom: Rgb, width: number): void;
}

export interface SceneryDeps {
  readonly art: Readonly<Record<BiomeId, BiomeArtSprites>>;
  readonly borders: ReadonlyMap<BorderKey, BorderSprites>;
  /** Landmarks along the journey (v3 Step 11); none in tests that leave them out. */
  readonly landmarks?: readonly LandmarkSprite[] | undefined;
  /** The time of day mixed into the sky (v3 Step 11); none: the biome's own sky. */
  readonly skyTint?: (() => Tint) | undefined;
  /**
   * Drawn right after the far and mid layers (v3 Step 11: the background
   * animals in the live scene); the results still has none.
   */
  readonly afterLayer?: (layer: AmbientLayer, cameraX: number, width: number) => void;
  /** Seeds where props stand: everyone sees the same walk that day. */
  readonly seed: string;
  /** Borders cut at the biome's start: no blend, no mixed props. */
  readonly reducedMotion: boolean;
}

/**
 * Draws the scenery for a camera position and a place on the strip: the sky
 * mixed between two biomes by blend (and tinted by the time of day), the
 * parallax layers with their landmarks and animals (drawLayers.ts), border
 * ground tiles and gateways, ground landmarks, and props (drawProps.ts).
 * Colours and scratch state are made once: a frame allocates nothing of ours.
 */
export function createSceneryRenderer(backend: SceneryBackend, deps: SceneryDeps) {
  const skyAt = createSkyMix(deps.art);
  const tinted = deps.skyTint ? createSkyTinter(deps.skyTint) : null;
  const drawLandmarks = createLandmarkDrawer(backend, deps.landmarks ?? []);
  const drawBorders = createBorderDrawer(backend, deps.borders);
  const drawProps = createPropDrawer(backend, deps.art, deps.seed, deps.reducedMotion);
  const drawLayers = createLayerDrawer(backend, deps.art, (layer, focusX, cameraX, width) => {
    drawLandmarks(layer, focusX, cameraX, width);
    deps.afterLayer?.(layer, cameraX, width);
  });

  /**
   * focusX is the world x the view is about (the traveller): landmarks on
   * slower layers line up with it when the journey reaches them.
   */
  return (state: WorldState, cameraX: number, width: number, focusX: number) => {
    const sky = tinted ? tinted(skyAt(state)) : skyAt(state);
    backend.sky(sky.top, sky.bottom, width);
    drawLayers(state, cameraX, width, focusX);
    drawBorders(cameraX, width);
    drawLandmarks('ground', focusX, cameraX, width);
    drawProps(cameraX, width);
  };
}
