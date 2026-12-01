// Fixes for the merged database before any day uses it (v3 Step 6), so every
// day agrees on names. curated.json's display names can clash with another
// record's (the game's "Giraffe" species and the genus Giraffa, which the
// database also calls Giraffe): the curated one keeps the name and the other
// takes its scientific name. Names compare as the matcher reads them, so
// "Barn owls" (a group) clashes with "Barn owl". An alias two animals share, or another's display
// name, is dropped from both. A group whose representative curated.json moved
// elsewhere gets its best-known species below it instead. Pure.
import { MAX_INPUT_LENGTH } from '../../src/config/game.ts';
import { byPopularity } from '../../src/core/autoLevels.ts';
import { normalize } from '../../src/core/matcher/normalize.ts';
import type { Animal } from '../../src/core/types.ts';
import type { DbAnimal } from './dbAnimals.ts';
import { speciesBelow } from './groupAnswers.ts';

/** Names compare as the matcher reads them: "Barn owls" is "Barn owl". */
const key = (name: string) => normalize(name);

const rank = (a: DbAnimal, b: DbAnimal) =>
  Number(b.curated) - Number(a.curated) ||
  byPopularity({ ...a.animal, ...a, groups: [] }, { ...b.animal, ...b, groups: [] });

function renameClashes(db: Map<string, DbAnimal>, notes: string[]) {
  const byName = new Map<string, DbAnimal[]>();
  for (const d of db.values())
    byName.set(key(d.animal.display), [...(byName.get(key(d.animal.display)) ?? []), d]);
  for (const [name, clash] of byName) {
    if (clash.length < 2) continue;
    for (const d of clash.sort(rank).slice(1)) {
      const sci = d.scientific;
      if (!sci || byName.has(key(sci))) continue;
      const aliases = d.animal.aliases.filter((a) => key(a) !== key(sci));
      db.set(d.animal.id, { ...d, animal: { ...d.animal, display: sci, aliases } });
      notes.push(
        `"${d.animal.id}" renamed to "${sci}": "${name}" belongs to "${clash[0]!.animal.id}"`,
      );
    }
  }
}

function dropSharedAliases(db: Map<string, DbAnimal>) {
  const owners = new Map<string, Set<string>>();
  for (const { animal } of db.values()) {
    for (const n of [animal.display, ...animal.aliases])
      owners.set(key(n), (owners.get(key(n)) ?? new Set()).add(animal.id));
  }
  for (const d of db.values()) {
    const aliases = d.animal.aliases.filter((a) => owners.get(key(a))!.size === 1);
    if (aliases.length !== d.animal.aliases.length)
      db.set(d.animal.id, { ...d, animal: { ...d.animal, aliases } });
  }
}

function fixRepresentatives(db: Map<string, DbAnimal>, notes: string[]) {
  const below = speciesBelow([...db.values()].map((d) => d.animal));
  for (const d of db.values()) {
    const species = below.get(d.animal.id);
    if (d.animal.kind !== 'group' || !species) continue;
    const rep = d.animal.representative;
    if (rep && species.some((s) => s.id === rep && s.display.length <= MAX_INPUT_LENGTH)) continue;
    const best = species
      .filter((s: Animal) => s.display.length <= MAX_INPUT_LENGTH)
      .map((s) => db.get(s.id)!)
      .sort(rank)[0];
    if (!best) continue;
    db.set(d.animal.id, { ...d, animal: { ...d.animal, representative: best.animal.id } });
    notes.push(
      `"${d.animal.id}" is drawn as "${best.animal.id}" (its representative "${rep}" is not below it)`,
    );
  }
}

/** The database with clashing names and misplaced representatives fixed, and what changed. */
export function tidyDb(input: ReadonlyMap<string, DbAnimal>): {
  db: Map<string, DbAnimal>;
  notes: string[];
} {
  const db = new Map(input);
  const notes: string[] = [];
  renameClashes(db, notes);
  dropSharedAliases(db);
  fixRepresentatives(db, notes);
  return { db, notes };
}
