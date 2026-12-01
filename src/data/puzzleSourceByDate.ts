// The puzzle source for a day (v3 Step 6): compiled bundles from V3_FROM,
// the older puzzle files and animals.json before it. Both share one loader.
import { V3_FROM } from '@/config/days';
import type { PuzzleSource } from '@/core/puzzleSource';
import type { DateKey } from '@/core/types';
import { createDayBundleSource } from './dayBundleSource';
import type { JsonLoader } from './jsonLoader';
import { createLocalPuzzleSource } from './localPuzzleSource';

/** Whether a day plays from a compiled bundle. */
export const playsFromBundle = (key: DateKey): boolean => key >= V3_FROM;

export function createPuzzleSourceByDate(loader: JsonLoader): PuzzleSource {
  const older = createLocalPuzzleSource({ loader });
  const compiled = createDayBundleSource(loader);
  const pick = (key: DateKey) => (playsFromBundle(key) ? compiled : older);
  return {
    getPuzzle: (key) => pick(key).getPuzzle(key),
    getAnimals: (key) => pick(key).getAnimals(key),
    getDayArt: (key) => pick(key).getDayArt(key),
  };
}
