import type { AnimalArt, Palette } from '@/config/render';
import type { AnimalId, AnimalLookup, DateKey, Puzzle } from './types';

/**
 * A compiled day's own art (v3 Step 6): its animals' palette names and the
 * palettes they use. Older days have none: animals.json and palettes.json do.
 */
export interface DayArt {
  readonly art: ReadonlyMap<AnimalId, AnimalArt>;
  readonly palettes: ReadonlyMap<string, Palette>;
}

/** Where puzzles and the animal registry come from (static files now, an API later). */
export interface PuzzleSource {
  /** Resolves null when there is no puzzle for that key. Rejects on bad data or network errors. */
  getPuzzle(key: DateKey): Promise<Puzzle | null>;
  /** Every animal the day's puzzle needs (older days: all of animals.json). */
  getAnimals(key: DateKey): Promise<AnimalLookup>;
  /** The day's own art, or null where the shared files have it. */
  getDayArt(key: DateKey): Promise<DayArt | null>;
}
