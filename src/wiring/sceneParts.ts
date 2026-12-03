// The live scene (Kaplay and src/scene), loaded with import() by
// wiring/startScene.ts so none of it is in the first JavaScript.
import { SPRITE_SOURCE } from '@/config/render';
import type { GameBus } from '@/core/events';
import type { DayArt } from '@/core/puzzleSource';
import type { Animal, AnimalId, Puzzle, RunState } from '@/core/types';
import type { JsonLoader } from '@/data/jsonLoader';
import { createAtlasSheets, loadArtWith, loadSpriteArt } from '@/data/spriteArtSource';
import { createScene, type Scene } from '@/scene/sceneManager';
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
): LiveScene | null {
  const container = document.querySelector<HTMLElement>('#scene');
  if (!container) return null;
  try {
    const scene = createScene(container, bus, {
      animals,
      puzzleDate: puzzle.date,
      currentRun,
      createSprites: (k) => {
        const emoji = createEmojiSpriteProvider(k);
        if (SPRITE_SOURCE === 'emoji') return emoji;
        const atlas = createAtlasSheets(loader);
        return createPixelSpriteProvider(k, {
          // A compiled day brings its own colours; older days take animals.json's.
          loadArt: () =>
            dayArt
              ? loadArtWith(loader, { animals: dayArt.art, palettes: dayArt.palettes })
              : loadSpriteArt(loader),
          loadSheet: async (archetype) => readAtlasSheet(await atlas(archetype)),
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
