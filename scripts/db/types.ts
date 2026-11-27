// One line of db/taxa.jsonl.gz: a kept taxon as the build generates it.
// Never hand-edited: curated.json holds the hand-written fields (scripts/db/merge.ts).
import type { Rank } from '../../src/config/db.ts';
import type { AnimalClass } from '../../src/config/traits.ts';

export interface DbRecord {
  readonly id: string;
  readonly qid: string;
  readonly kind: 'species' | 'group';
  readonly rank: Rank;
  readonly scientific: string | null;
  readonly display: string;
  /** Other usable English common names, then the scientific name. */
  readonly aliases: readonly string[];
  /** The nearest kept group above it, by id. */
  readonly parent: string | null;
  /** A group's most popular species below it, by id. */
  readonly representative?: string;
  /** The DB_ROOTS taxon it was found under, by scientific name. */
  readonly root: string | null;
  readonly class?: AnimalClass;
  readonly sitelinks: number;
  readonly pageviews?: number;
  readonly iucn?: string;
  readonly extinct: boolean;
  readonly wiki?: string;
  /** Kept only because its English label differs from its scientific name. */
  readonly labelOnly?: true;
}
