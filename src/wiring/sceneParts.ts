// The live scene (Kaplay and src/scene), loaded with import() by
// wiring/startScene.ts so none of it is in the first JavaScript.
import { SPRITE_SOURCE } from '@/config/render';
import type { GameBus } from '@/core/events';
import type { DayArt } from '@/core/puzzleSource';
import type { Animal, AnimalId, Puzzle, RunState } from '@/core/types';
import type { JsonLoader } from '@/data/jsonLoader';
import { loadSceneryArt } from '@/data/sceneryArtSource';
import { createAtlasSheets, loadArtWith, loadSpriteArt } from '@/data/spriteArtSource';
import { createScene, type Scene } from '@/scene/sceneManager';
import type { CosmeticId } from '@/config/cosmetics';
import { createEmojiSpriteProvider } from '@/scene/sprites/emojiSpriteProvider';
import { createPixelSpriteProvider, readAtlasSheet } from '@/scene/sprites/pixelSpriteProvider';

export type LiveScene = Pick<Scene, 'portraits' | 'backdrops' | 'ready'>;

/**
 * The scene is scenery: if it can't start (no WebGL, say), the game is still
 * fully playable over the CSS backdrop, so a failure is only logged.
 */
export function createLiveScene(
  bus: GameBus,
  puzzle: Puzzle,
  animals: ReadonlyMap<AnimalId, Animal>,
  loader: JsonLoader,
  currentRun: () => RunState,
  dayArt: DayArt | null,
  /** Achievement cosmetics the traveller wears (v3 Step 11). */
  cosmetics: readonly CosmeticId[] = [],
): LiveScene | null {
  const container = document.querySelector<HTMLElement>('#scene');
  if (!container) return null;
  // One set of atlases for the party and the background animals (v3 Step 11).
  const atlas = createAtlasSheets(loader);
  const loadSheet = async (archetype: string) => readAtlasSheet(await atlas(archetype));
  try {
    const scene = createScene(container, bus, {
      animals,
      puzzleDate: puzzle.date,
      currentRun,
      sceneryArt: () => loadSceneryArt(loader),
      ...(SPRITE_SOURCE === 'pixel' ? { loadSheet } : {}),
      createSprites: (k) => {
        const emoji = createEmojiSpriteProvider(k, cosmetics);
        if (SPRITE_SOURCE === 'emoji') return emoji;
        return createPixelSpriteProvider(k, {
          // A compiled day brings its own colours; older days take animals.json's.
          loadArt: () =>
            dayArt
              ? loadArtWith(loader, { animals: dayArt.art, palettes: dayArt.palettes })
              : loadSpriteArt(loader),
          loadSheet,
          fallback: emoji,
        });
      },
    });
    scene.ready.catch((error: unknown) => console.error('Scene sprites failed to load', error));
    return scene;
  } catch (error) {
    console.error('Scene failed to start; playing without it', error);
    return null;
  }
}
