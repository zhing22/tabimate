// The scene's pieces that need no Kaplay: the Town still painted while the
// day loads, and pixel portraits of any animal (the loading card, the Field
// Journal). Loaded with import() by wiring/startScene.ts.
import type { CosmeticId } from '@/config/cosmetics';
import type { Portraits } from '@/core/portrait';
import type { Directory } from '@/data/animalDirectory';
import type { JsonLoader } from '@/data/jsonLoader';
import { createAtlasSheets, loadArtWith } from '@/data/spriteArtSource';
import { readAtlasSheet } from '@/scene/sprites/sheetImages';
import { createStillPortraits } from '@/scene/sprites/stillPortraits';
import { showStillScene } from '@/scene/stillScene';

/** The Town on a plain canvas (no Kaplay, no sprites); null with nowhere to draw. */
export function showStill(): { dispose(): void } | null {
  const container = document.querySelector<HTMLElement>('#scene');
  return container ? showStillScene(container, 'town') : null;
}

/**
 * Portraits of any animal the directory has loaded: its maps grow as the
 * Journal and History load finds from other days, so one set of portraits
 * serves them all.
 */
export function createJournalPortraits(
  directory: Directory,
  loader: JsonLoader,
  cosmetics: () => readonly CosmeticId[] = () => [],
): Portraits {
  const atlas = createAtlasSheets(loader);
  return createStillPortraits({
    animals: directory.known,
    cosmetics,
    loadArt: async () => {
      await directory.artReady();
      return loadArtWith(loader, { animals: directory.art, palettes: directory.palettes });
    },
    loadSheet: async (archetype) => readAtlasSheet(await atlas(archetype)),
  });
}
