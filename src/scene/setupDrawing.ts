// Everything the live scene draws with, made once: effects, the scenery (and
// the results stills from the same art), the time-of-day sky and the renderer.
// The background animals and the weather (sceneExtras.ts) load with import()
// once the sprites are ready: nothing in the first frames needs them.
import type { KAPLAYCtx } from 'kaplay';
import type { DateKey, Animal, AnimalId } from '@/core/types';
import { createEffectsLayer } from './effects/effectsLayer';
import { createRenderer } from './renderer';
import type { SceneExtras } from './sceneExtras';
import { setupScenery } from './setupScenery';
import { localSkyTint } from './sky/localTint';
import type { LoadedSheet } from './sprites/sheetImages';
import type { SpriteProvider } from './sprites/spriteProvider';
import type { World } from './world';

export interface DrawingDeps {
  readonly animals: ReadonlyMap<AnimalId, Animal>;
  readonly puzzleDate: DateKey;
  readonly reducedMotion: boolean;
  readonly sprites: SpriteProvider;
  /** Resolves once the party's sprites are loaded; the extras load after it. */
  readonly ready: Promise<void>;
  readonly sceneryArt?: (() => Promise<ReadonlyMap<string, HTMLImageElement>>) | undefined;
  readonly loadSheet?: ((archetype: string) => Promise<LoadedSheet>) | undefined;
}

export function setupDrawing(k: KAPLAYCtx, world: World, deps: DrawingDeps) {
  const { reducedMotion } = deps;
  const effects = createEffectsLayer(k, { reducedMotion });
  const { scenery, backdrop, syncSky } = setupScenery(k, {
    puzzleDate: deps.puzzleDate,
    reducedMotion,
    sceneryArt: deps.sceneryArt,
  });
  let extras: SceneExtras | null = null;
  void deps.ready
    .then(() => import('./sceneExtras'))
    .then((m) => (extras = m.createSceneExtras(k, deps)))
    .catch((error: unknown) => console.warn('No background animals or weather', error));
  const draw = createRenderer(k, world, {
    ...scenery,
    sprites: deps.sprites,
    effects,
    skyTint: localSkyTint(),
    extras: () => extras,
  });
  return { draw, backdrop, syncSky, effects };
}
