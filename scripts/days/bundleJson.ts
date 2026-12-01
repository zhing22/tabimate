// A day bundle's JSON (v3 Step 6; read by src/data/dayBundle.ts). Besides the
// answers it carries every animal they lean on: each group's representative
// (its sprite) and every catalogue animal above them (so the Journal's sets,
// which follow the catalogue's groups, see where a find belongs). Each
// animal's parent is its nearest ancestor in the bundle. Pure.
import { MAX_INPUT_LENGTH } from '../../src/config/game.ts';
import { puzzleNumber } from '../../src/core/date.ts';
import { normalize } from '../../src/core/matcher/normalize.ts';
import { ancestorIds, type Db, type LevelledAnswer } from './answers.ts';

export interface CompiledPrompt {
  readonly id: string;
  readonly text: string;
  /** The prompt source's category: the game's one-time tips read it. */
  readonly category: string;
  readonly answers: readonly LevelledAnswer[];
}

export interface BundleInput {
  readonly date: string;
  readonly prompts: readonly CompiledPrompt[];
  readonly db: Db;
  /** Ids of the hand-curated animals (animals.json). */
  readonly catalogue: ReadonlySet<string>;
  /** palettes.json. */
  readonly palettes: Readonly<Record<string, unknown>>;
}

/** The answers, their groups' representatives and catalogue ancestors, until nothing is added. */
export function bundleIds(
  answers: Iterable<string>,
  db: Db,
  catalogue: ReadonlySet<string>,
): Set<string> {
  const ids = new Set(answers);
  const todo = [...ids];
  const add = (id: string | undefined) => {
    // An animal with a name too long to type never joins: the reader would refuse it.
    const named = id ? db.get(id)?.animal.display : undefined;
    if (!id || !named || named.length > MAX_INPUT_LENGTH || ids.has(id)) return;
    ids.add(id);
    todo.push(id);
  };
  for (let id = todo.pop(); id !== undefined; id = todo.pop()) {
    add(db.get(id)?.animal.representative);
    for (const a of ancestorIds(id, db)) if (catalogue.has(a)) add(a);
  }
  return ids;
}

const nearestIn = (id: string, ids: ReadonlySet<string>, db: Db) =>
  ancestorIds(id, db).find((a) => ids.has(a));

/** Aliases another animal of the day also uses, or too long to type: dropped, with a warning. */
function usableAliases(ids: ReadonlySet<string>, db: Db, warn: (m: string) => void) {
  const owners = new Map<string, Set<string>>();
  const note = (name: string, id: string) => {
    const key = normalize(name);
    owners.set(key, (owners.get(key) ?? new Set()).add(id));
  };
  for (const id of ids)
    [db.get(id)!.animal.display, ...db.get(id)!.animal.aliases].forEach((n) => note(n, id));
  const out = new Map<string, string[]>();
  for (const id of ids) {
    const keep = db.get(id)!.animal.aliases.filter((alias) => {
      const shared = owners.get(normalize(alias))!.size > 1;
      if (shared || alias.length > MAX_INPUT_LENGTH)
        warn(`alias "${alias}" of ${id} dropped (${shared ? 'shared' : 'too long'})`);
      return !shared && alias.length <= MAX_INPUT_LENGTH;
    });
    out.set(id, keep);
  }
  return out;
}

const naming = (id: string, ids: ReadonlySet<string>, db: Db) => {
  const { animal } = db.get(id)!;
  const parent = nearestIn(id, ids, db);
  return { display: animal.display, kind: animal.kind, ...(parent ? { parent } : {}) };
};

/** An animal's look and facts; its representative only when that is in `ids` too. */
export function artEntry(id: string, ids: ReadonlySet<string>, db: Db) {
  const { animal, art } = db.get(id)!;
  const representative = ids.has(animal.representative ?? '') ? animal.representative : undefined;
  const { archetype, movement, size, tint, emoji, palette, shinyPalette, paletteOverride } = art;
  return Object.fromEntries(
    Object.entries({
      archetype,
      movement,
      size,
      tint,
      emoji,
      palette,
      shinyPalette,
      paletteOverride,
      representative,
      description: animal.description,
      descriptionReviewed:
        animal.description === undefined ? undefined : animal.descriptionReviewed,
      wiki: animal.wiki,
      class: animal.traits?.class,
    }).filter(([, v]) => v !== undefined),
  );
}

/** The palettes the day's animals name, with each one's designed plain version. */
function usedPalettes(ids: ReadonlySet<string>, db: Db, palettes: BundleInput['palettes']) {
  const names: string[] = [];
  for (const id of ids) {
    const { palette, shinyPalette } = db.get(id)!.art;
    for (const name of [palette, shinyPalette, palette && `${palette}-plain`])
      if (name) names.push(name);
  }
  return Object.fromEntries(
    names
      .filter((n) => palettes[n] !== undefined)
      .sort()
      .map((n) => [n, palettes[n]]),
  );
}

export function bundleJson(input: BundleInput, warn: (m: string) => void) {
  const { date, prompts, db, catalogue } = input;
  const answerIds = new Set(prompts.flatMap((p) => p.answers.map((a) => a.id)));
  const ids = bundleIds(answerIds, db, catalogue);
  const aliases = usableAliases(ids, db, warn);
  const sorted = [...ids].sort();
  return {
    date,
    number: puzzleNumber(date),
    prompts: prompts.map((p) => ({
      id: p.id,
      text: p.text,
      category: p.category,
      answers: p.answers.map((a) => ({
        id: a.id,
        ...naming(a.id, ids, db),
        aliases: aliases.get(a.id),
        level: a.level,
      })),
    })),
    animals: Object.fromEntries(sorted.map((id) => [id, artEntry(id, ids, db)])),
    related: Object.fromEntries(
      sorted.filter((id) => !answerIds.has(id)).map((id) => [id, naming(id, ids, db)]),
    ),
    palettes: usedPalettes(ids, db, input.palettes),
  };
}
