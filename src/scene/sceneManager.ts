import kaplay, { type KAPLAYCtx } from 'kaplay';
import { revealNameMs } from '@/config/game';
import { MAX_VISIBLE_WIDTH, NATIVE_HEIGHT } from '@/config/render';
import type { GameBus } from '@/core/events';
import type { Backdrops, Portraits } from '@/core/portrait';
import type { Animal, AnimalId, DateKey, RunState } from '@/core/types';
import { watchCanvasLayout } from './canvasLayout';
import { createEffectsLayer } from './effects/effectsLayer';
import { createRenderer } from './renderer';
import { setupScenery } from './setupScenery';
import { createSpriteLoads } from './spriteLoads';
import type { SpriteProvider } from './sprites/spriteProvider';
import { createWorld } from './world';
import { backgroundAnimals } from './ambient/backgroundAnimals';
import { localSkyTint } from './sky/localTint';
import type { LoadedSheet } from './sprites/sheetImages';

export interface SceneDeps {
  readonly animals: ReadonlyMap<AnimalId, Animal>;
  /** Seeds where props stand, so everyone sees the same walk that day. */
  readonly puzzleDate: DateKey;
  readonly createSprites: (k: KAPLAYCtx) => SpriteProvider;
  readonly reducedMotion?: boolean;
  /** Real scenery art to paint over the placeholders (v3 Step 11); none: placeholders only. */
  readonly sceneryArt?: () => Promise<ReadonlyMap<string, HTMLImageElement>>;
  /** Sheets for the background animals (v3 Step 11, the sprite atlases); none: no animals. */
  readonly loadSheet?: (archetype: string) => Promise<LoadedSheet>;
  /**
   * The run as it stands, read once as the scene starts: its code loads with
   * import(), so by then the game may have restored a run or taken answers,
   * events the scene never heard. Absent or empty: nothing to catch up on.
   */
  readonly currentRun?: () => RunState;
}

export interface Scene {
  /** Resolves once the sprites are loaded (the world is drawn before that). */
  readonly ready: Promise<void>;
  /** Stills of the sprites for the UI, once they are loaded (null if they failed). */
  readonly portraits: Portraits;
  /** A still of the scenery where a run ended, for the results line-up. */
  readonly backdrops: Backdrops;
  dispose(): void;
}

// Frames this long or longer (a stall, a tab coming back) count as one short step.
const MAX_STEP_S = 0.1;

/**
 * The canvas world behind the UI. It only listens to game events and never
 * talks back: the game plays the same without it.
 */
export function createScene(container: HTMLElement, bus: GameBus, deps: SceneDeps): Scene {
  const canvas = document.createElement('canvas');
  canvas.className = 'scene__canvas';
  container.append(canvas);

  // A fixed buffer at native resolution, scaled up by CSS in whole device pixels
  // (see layout). Kaplay never has to resize it, and the GPU fills few pixels.
  const k = kaplay({
    canvas,
    width: MAX_VISIBLE_WIDTH,
    height: NATIVE_HEIGHT,
    scale: 1,
    pixelDensity: 1,
    crisp: true,
    texFilter: 'nearest',
    global: false,
    loadingScreen: false,
    focus: false,
    touchToMouse: false,
    debug: false,
    burp: false,
    background: [0, 0, 0],
  });
  // Kaplay makes its canvas focusable; it must never take focus (and the
  // phone keyboard) from the answer box.
  canvas.tabIndex = -1;
  // Kaplay sets image-rendering: crisp-edges inline, which Chrome ignores (it
  // would smooth the upscale). pixelated is the value every browser honours.
  canvas.style.imageRendering = 'pixelated';

  const reducedMotion =
    deps.reducedMotion ?? window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const world = createWorld({ animals: deps.animals, reducedMotion });
  const sprites = deps.createSprites(k);
  // Every sprite up front on a small day; on a compiled day, each as it is needed.
  const loads = createSpriteLoads(sprites, deps.animals);
  let loaded = false;
  const ready = loads.ready.then(() => {
    loaded = true;
  });
  const effects = createEffectsLayer(k, { reducedMotion });
  const { scenery, backdrop, syncSky } = setupScenery(k, {
    puzzleDate: deps.puzzleDate,
    reducedMotion,
    sceneryArt: deps.sceneryArt,
  });
  const ambient = deps.loadSheet ? backgroundAnimals(k, deps, reducedMotion) : undefined;
  const draw = createRenderer(k, world, {
    ...scenery,
    sprites,
    effects,
    ambient,
    date: deps.puzzleDate,
    skyTint: localSkyTint(),
  });

  const layout = watchCanvasLayout(container, canvas);

  const onVisibility = () => {
    k.debug.paused = document.hidden;
  };
  document.addEventListener('visibilitychange', onVisibility);

  k.onUpdate(() => world.update(Math.min(k.dt(), MAX_STEP_S)));
  k.onDraw(() => {
    syncSky(container, world.state);
    draw(layout.view, loaded);
  });

  // An answer joins the party while its reveal is still up, the moment the
  // card shows its name (same timing config as the UI), so the player sees the
  // animal fall in behind them and the walk, and any new biome, straight away.
  // A join also waits for its sprite (made during the reveal on a compiled
  // day); joins stay in answer order. A restore cancels what is pending.
  const joins = new Set<ReturnType<typeof setTimeout>>();
  let generation = 0;
  let queue: Promise<void> = Promise.resolve();
  const cancelJoins = () => {
    generation++;
    for (const timer of joins) clearTimeout(timer);
    joins.clear();
  };
  const later = (sprite: Promise<void>, act: () => void) => {
    const asOf = generation;
    queue = queue
      .then(() => sprite)
      .then(() => {
        if (asOf === generation) act();
      });
  };
  // The party as the run stands: every saved answer has been revealed (a
  // reload mid-reveal included), idle effects, no entrances.
  const restore = (state: RunState) => {
    cancelJoins();
    later(loads.ensure(state.results.map((r) => r.match.animalId)), () => {
      world.restore(state.results);
      effects.sync(world.followers, false);
      if (state.status === 'finished') world.endJourney();
    });
  };
  const stops = [
    bus.on('runRestored', ({ state }) => restore(state)),
    // The results say which biome was reached; no title card over them.
    bus.on('runFinished', () => world.endJourney()),
    bus.on('answerMatched', ({ result }) => {
      // As the reveal shows the name (after the jackpot freeze for a top-level find).
      const at = revealNameMs(result.match.level);
      const sprite = loads.ensure([result.match.animalId]);
      const timer = setTimeout(() => {
        joins.delete(timer);
        later(sprite, () => {
          world.join(result);
          effects.sync(world.followers, true); // the newcomer makes its entrance
        });
      }, at);
      joins.add(timer);
    }),
  ];
  // Started late (its code loaded after the game began): catch up with the run.
  const current = deps.currentRun?.();
  if (current && current.results.length > 0) restore(current);

  return {
    ready,
    backdrops: (score) => Promise.resolve(backdrop(score)),
    portraits: (animal, shiny, outfit) =>
      (animal ? loads.ensure([animal.id]) : ready).then(
        () => sprites.portrait(animal, shiny, outfit),
        () => null,
      ),
    dispose() {
      for (const stop of stops) stop();
      cancelJoins();
      layout.dispose();
      document.removeEventListener('visibilitychange', onVisibility);
      effects.dispose();
      k.quit();
      canvas.remove();
    },
  };
}
