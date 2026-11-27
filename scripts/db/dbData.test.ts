// The built database (db/taxa.jsonl.gz, committed) against the game's data:
// what a rebuild must never break. Reads files only, no network.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DB_PATHS } from '../../src/config/db';
import { readTaxa } from './files';
import { nameKey } from './names';

interface GameAnimal {
  readonly id: string;
  readonly kind: 'species' | 'group';
}

const records = readTaxa(DB_PATHS.taxa);
const byId = new Map(records.map((r) => [r.id, r]));
const game = JSON.parse(readFileSync(DB_PATHS.animals, 'utf8')) as GameAnimal[];

/**
 * The game's best-known groups: each must be a group taxon in the database.
 * Not butterfly: Wikidata has "Butterfly" only as a common-name item outside
 * the taxon tree (no taxon is named Butterfly), so it stays on the report's
 * unmatched list for a person to settle.
 */
const KEY_GROUPS = ['shark', 'snake', 'lizard', 'hedgehog'];

describe('db/taxa.jsonl.gz', () => {
  it("keeps every game id on a taxon of the same kind (a group is never a species's id)", () => {
    const wrong = game
      .filter((a) => byId.has(a.id) && byId.get(a.id)!.kind !== a.kind)
      .map((a) => `${a.id}: ${a.kind} in the game, ${byId.get(a.id)!.kind} in the database`);
    expect(wrong).toEqual([]);
  });

  it('has the best-known game groups as groups', () => {
    const missing = KEY_GROUPS.filter((id) => byId.get(id)?.kind !== 'group');
    expect(missing).toEqual([]);
  });

  it('shows every display name once', () => {
    const seen = new Map<string, string>();
    const clashes: string[] = [];
    for (const r of records) {
      const key = nameKey(r.display);
      const other = seen.get(key);
      if (other !== undefined) clashes.push(`${r.id} and ${other}: "${r.display}"`);
      seen.set(key, r.id);
    }
    expect(clashes.slice(0, 10)).toEqual([]);
  });

  it("never gives a species an alias that is a group's name", () => {
    const groupNames = new Set(
      records
        .filter((r) => r.kind === 'group')
        .flatMap((r) => [r.display, ...r.aliases].map(nameKey)),
    );
    const bad = records
      .filter((r) => r.kind === 'species')
      .flatMap((r) =>
        r.aliases.filter((a) => groupNames.has(nameKey(a))).map((a) => `${r.id}: ${a}`),
      );
    expect(bad.slice(0, 10)).toEqual([]);
  });
});
