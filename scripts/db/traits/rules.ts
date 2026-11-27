// db/trait-rules.json: traits every animal below a taxon inherits, keyed by
// the taxon's QID with its scientific name for readability. Hand-edited; read
// with the game's own trait readers (data/readAnimal.ts), so a value outside
// config/traits.ts fails here, not silently in a prompt.
import { readFileSync } from 'node:fs';
import type { AnimalTraits } from '../../../src/core/types.ts';
import { readTraits } from '../../../src/data/readAnimal.ts';
import { createJsonReader, field } from '../../../src/data/jsonReader.ts';

export interface TraitRule {
  readonly qid: string;
  readonly scientific: string;
  readonly traits: AnimalTraits;
}

const QID = /^Q\d+$/;

/** The rules from JSON text; throws (DataError) naming the bad rule and value. */
export function parseRules(text: string, file: string): TraitRule[] {
  const r = createJsonReader(file);
  const root = r.object(JSON.parse(text) as unknown, '');
  return Object.entries(root).map(([qid, value]) => {
    if (!QID.test(qid)) r.fail(qid, 'must be a Wikidata QID (Q123)');
    const rule = r.object(value, qid);
    return {
      qid,
      scientific: r.string(rule['scientific'], field(qid, 'scientific')),
      traits: readTraits(r, rule['traits'], field(qid, 'traits')),
    };
  });
}

export const loadRules = (path: string): TraitRule[] =>
  parseRules(readFileSync(path, 'utf8'), path);
