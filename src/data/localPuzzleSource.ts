import { isDateKey } from '@/core/date';
import type { AnimalLookup, DateKey } from '@/core/types';
import type { PuzzleSource } from '@/core/puzzleSource';
import { loadBonus } from './bonusFile';
import { createJsonLoader, loadRequired, MISSING, type JsonLoader } from './jsonLoader';
import { validateAnimals, validatePuzzle } from './validate';

export { bonusFile } from './bonusFile';

export type LocalPuzzleSourceOptions =
  | { readonly baseUrl: string; readonly fetch?: typeof fetch }
  /** Share a loader so files read elsewhere too (animals.json) are fetched once. */
  | { readonly loader: JsonLoader };

export const ANIMALS_FILE = 'data/animals.json';
export const puzzleFile = (key: DateKey): string => `data/puzzles/${key}.json`;

/** Reads puzzles and animals from the static files in public/data (days before V3_FROM). */
export function createLocalPuzzleSource(options: LocalPuzzleSourceOptions): PuzzleSource {
  const loader = 'loader' in options ? options.loader : createJsonLoader(options);
  const load = (file: string) => loader.load(file);

  let animals: Promise<AnimalLookup> | null = null;

  function getAnimals(): Promise<AnimalLookup> {
    animals ??= loadRequired(loader, ANIMALS_FILE)
      .then((json) => validateAnimals(json, ANIMALS_FILE))
      .catch((error: unknown) => {
        animals = null; // let the next call retry instead of caching the failure
        throw error;
      });
    return animals;
  }

  /**
   * The puzzle checked against the animals. A fresh puzzle can meet an older
   * animals.json from the service worker's cache (a slow network: the set is
   * consistent, just old) and name an animal it lacks: so on any failure the
   * set is fetched again, fresh, and checked once more before giving up.
   */
  async function checked(json: unknown, file: string, key: DateKey) {
    try {
      return validatePuzzle(json, { file, key, animals: await getAnimals() });
    } catch {
      loader.refreshSet();
      animals = null;
      return validatePuzzle(json, { file, key, animals: await getAnimals() });
    }
  }

  async function getPuzzle(key: DateKey) {
    if (!isDateKey(key)) throw new RangeError(`Invalid puzzle key "${key}"`);
    const file = puzzleFile(key);
    const [json] = await Promise.all([load(file), getAnimals()]);
    if (json === MISSING) return null;
    const puzzle = await checked(json, file, key);
    const encounters = await loadBonus(loader, key, puzzle.prompts.length);
    return encounters ? { ...puzzle, encounters } : puzzle;
  }

  return { getPuzzle, getAnimals: () => getAnimals(), getDayArt: () => Promise.resolve(null) };
}
