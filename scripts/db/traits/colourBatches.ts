// db/colour-batches/NNN.json: the top DB_TRAITS.colourTop species by
// popularity, DB_TRAITS.colourBatchSize per file, each with its name, class
// and the start of its English Wikipedia summary (CC BY-SA 4.0, the article at
// its wiki link), for drafting main colours and patterns. A drafted entry has
// source 'ai-draft' and reviewed false until a person checks it; a blank
// (null) colour or pattern is unknown, never "none".
import type { BlueSource, Colour, Pattern } from '../../../src/config/traits.ts';
import type { AnimalTraits } from '../../../src/core/types.ts';

export interface ColourEntry {
  readonly id: string;
  readonly qid: string;
  readonly name: string;
  readonly class: string | null;
  readonly summary: string | null;
  readonly colours: readonly Colour[] | null;
  readonly pattern: readonly Pattern[] | null;
  readonly blueSource: BlueSource | null;
  readonly source: 'ai-draft' | 'person' | null;
  readonly reviewed: boolean;
}

export interface ColourBatch {
  readonly batch: number;
  readonly note: string;
  readonly species: readonly ColourEntry[];
}

export const BATCH_NOTE =
  'Summaries: English Wikipedia (CC BY-SA 4.0), the article at each wiki link. Fill colours ' +
  '(main body colours only) and pattern conservatively; leave null when unsure. Drafts: ' +
  "source 'ai-draft', reviewed false.";

export const batchFile = (n: number): string => `${String(n).padStart(3, '0')}.json`;

/** A drafted entry's traits (none for an entry not drafted yet). */
export function colourTraits(entry: ColourEntry): AnimalTraits | null {
  if (entry.source === null) return null;
  const traits: AnimalTraits = {
    ...(entry.colours && entry.colours.length > 0 ? { colours: entry.colours } : {}),
    ...(entry.pattern && entry.pattern.length > 0 ? { pattern: entry.pattern } : {}),
    ...(entry.blueSource ? { blueSource: entry.blueSource } : {}),
  };
  return Object.keys(traits).length > 0 ? traits : null;
}
