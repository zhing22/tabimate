import type { KAPLAYCtx } from 'kaplay';
import { BIOMES, type BiomeId } from '@/config/biomes';
import type { DateKey } from '@/core/types';
import { createBackdrops } from './backdrop';
import { loadBiomeArt } from './biomes/load';
import { loadBorderArt } from './borders/load';
import { loadLandmarkArt } from './landmarks/load';
import { applySceneryArt, type ArtPiece } from './sceneryArt';
import type { SceneryDeps } from './drawScenery';
import { dominantBiome, type WorldState } from './strip';

/**
 * The scene area's colours for a biome: the sky's top colour above the scene,
 * its ground below it (also on <html> as --stage-ground), and the frame style
 * on very wide windows (base.css, shell.css and sceneFrame.css read these).
 */
export function paintSceneArea(container: HTMLElement, biome: BiomeId, skyTop: string): void {
  const def = BIOMES.find((b) => b.id === biome);
  container.style.setProperty('--scene-sky', skyTop);
  const ground = def?.palette.ground ?? skyTop;
  container.style.setProperty('--scene-ground', ground);
  // On <html> too: in portrait the space between the stage and the prompt card
  // continues the ground (shell.css).
  container.ownerDocument.documentElement.style.setProperty('--stage-ground', ground);
  container.dataset['frame'] = def?.frame ?? '';
}

/** Every piece real art can replace: biome layers, border tiles and gateways, landmarks. */
function* sceneryPieces(scenery: SceneryDeps): Generator<ArtPiece> {
  for (const biome of Object.values(scenery.art)) yield* biome.layers;
  for (const border of scenery.borders.values()) {
    if (border.groundTile) yield border.groundTile;
    if (border.gateway) yield border.gateway;
  }
  yield* scenery.landmarks ?? [];
}

/**
 * Loads the biome and border art once, for the live scene and the results
 * stills alike, and keeps the scene area's colours in step with the biome.
 */
export function setupScenery(
  k: KAPLAYCtx,
  options: {
    readonly puzzleDate: DateKey;
    readonly reducedMotion: boolean;
    /** Real scenery art (v3 Step 11), painted over the placeholders once it loads. */
    readonly sceneryArt?: (() => Promise<ReadonlyMap<string, HTMLImageElement>>) | undefined;
  },
) {
  const scenery: SceneryDeps = {
    art: loadBiomeArt(k),
    borders: loadBorderArt(k),
    landmarks: loadLandmarkArt(k),
    seed: options.puzzleDate,
    reducedMotion: options.reducedMotion,
  };
  void options.sceneryArt?.().then((images) => applySceneryArt(k, sceneryPieces(scenery), images));
  let skyShown: BiomeId | null = null;
  return {
    scenery,
    backdrop: createBackdrops(scenery),
    /** Sky above the scene, ground below and the frame follow the biome; set only when it changes. */
    syncSky: (container: HTMLElement, state: WorldState) => {
      const sky = dominantBiome(state);
      if (sky === skyShown) return;
      skyShown = sky;
      paintSceneArea(container, sky, scenery.art[sky].sky[0]);
    },
  };
}
