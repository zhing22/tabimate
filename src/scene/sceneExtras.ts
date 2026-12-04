// What the scene draws only once it is up (v3 Step 11): the background animals
// and the day's weather. Loaded with import() after the sprites are ready, so
// neither is in the first JavaScript; the first frames simply go without them.
import type { KAPLAYCtx } from 'kaplay';
import type { AmbientLayer } from '@/config/ambient';
import type { Animal, AnimalId, DateKey } from '@/core/types';
import { backgroundAnimals } from './ambient/backgroundAnimals';
import { createWeatherDrawer } from './sky/drawWeather';
import type { LoadedSheet } from './sprites/sheetImages';
import type { WorldState } from './strip';

export interface SceneExtras {
  /** Background animals on one layer; absent without sprite sheets. */
  readonly ambient?: (layer: AmbientLayer, cameraX: number, width: number) => void;
  readonly weather: (state: WorldState, width: number) => void;
}

export interface SceneExtrasDeps {
  readonly animals: ReadonlyMap<AnimalId, Animal>;
  readonly puzzleDate: DateKey;
  readonly loadSheet?: ((archetype: string) => Promise<LoadedSheet>) | undefined;
  readonly reducedMotion: boolean;
}

export function createSceneExtras(k: KAPLAYCtx, deps: SceneExtrasDeps): SceneExtras {
  const weather = createWeatherDrawer(k, deps.puzzleDate, deps.reducedMotion);
  const { loadSheet } = deps;
  if (!loadSheet) return { weather };
  return { ambient: backgroundAnimals(k, { ...deps, loadSheet }, deps.reducedMotion), weather };
}
