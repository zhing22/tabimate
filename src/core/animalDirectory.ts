import type { AnimalId, AnimalLookup } from './types';

/**
 * Animals beyond today's puzzle (v3 Step 6): the hand-curated catalogue the
 * Journal lists, and any animal a player found on another day, loaded on
 * demand (data/animalDirectory.ts reads name shards). The Journal, History
 * and achievements ask it before they show.
 */
export interface AnimalDirectory {
  /**
   * The catalogue and these animals (what the Journal lists; an animal outside
   * the catalogue hangs under its nearest catalogue group). Never rejects: what
   * can't be loaded (offline) is left out, and is asked for again next time.
   */
  lookup(ids: Iterable<AnimalId>): Promise<AnimalLookup>;
}
