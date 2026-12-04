// One prompt's answers (v3 Step 6): its rule run over the database (and groups
// most of whose species match it, groupAnswers.ts), plus include, minus
// exclude, the best known kept up to
// PROMPT_MAX_ANSWERS, each with its automatic level (core/autoLevels.ts). Pure.
import { PROMPT_MAX_ANSWERS } from '../../src/config/days.ts';
import { MAX_INPUT_LENGTH } from '../../src/config/game.ts';
import type { AnswerLevel } from '../../src/config/levels.ts';
import { autoLevels, byPopularity, type LevelCandidate } from '../../src/core/autoLevels.ts';
import { queryAnimals, type Ancestry } from '../../src/core/traits.ts';
import type { Animal } from '../../src/core/types.ts';
import type { DbAnimal } from './dbAnimals.ts';
import { inferredGroups, speciesBelow } from './groupAnswers.ts';
import type { DayPrompt, PromptSource } from './sources.ts';

export type Db = ReadonlyMap<string, DbAnimal>;

/** The database in the shapes the rules need, built once and shared by every prompt. */
export interface DbIndex {
  readonly db: Db;
  readonly all: readonly Animal[];
  readonly groups: readonly Animal[];
  readonly below: ReadonlyMap<string, readonly Animal[]>;
  /** Every group above an animal in the database ('under' rules), worked out once each. */
  readonly ancestry: Ancestry;
}

export function indexDb(db: Db): DbIndex {
  const all = [...db.values()].map((d) => d.animal);
  const known = new Map<string, readonly string[]>();
  const ancestry: Ancestry = (a) => {
    let ids = known.get(a.id);
    if (!ids) known.set(a.id, (ids = ancestorIds(a.id, db)));
    return ids;
  };
  const groups = all.filter((a) => a.kind === 'group');
  return { db, all, groups, below: speciesBelow(all), ancestry };
}

export interface LevelledAnswer {
  readonly id: string;
  readonly level: AnswerLevel;
}

/** Every animal above this one in the database, nearest first. */
export function ancestorIds(id: string, db: Db): string[] {
  const out: string[] = [];
  const seen = new Set([id]);
  for (let p = db.get(id)?.animal.parent; p && !seen.has(p); p = db.get(p)?.animal.parent) {
    out.push(p);
    seen.add(p);
  }
  return out;
}

const typeable = (id: string | undefined, db: Db) =>
  id !== undefined && (db.get(id)?.animal.display.length ?? Infinity) <= MAX_INPUT_LENGTH;

/**
 * Why an animal can't be an answer: a name too long to type, or a group with
 * no species below it to draw it with (curated.json can move the database's
 * representative to another group).
 */
export function unusable(id: string, db: Db): string | null {
  const { animal } = db.get(id)!;
  if (!typeable(id, db)) return 'its name is too long to type';
  const rep = animal.representative;
  if (animal.kind === 'group' && !(typeable(rep, db) && ancestorIds(rep!, db).includes(id))) {
    return 'a group with no representative species below it to draw it with';
  }
  return null;
}

/** What the rule (and its groups) match, plus include, minus exclude. */
function matchedIds(prompt: PromptSource, index: DbIndex): Set<string> {
  const matched = queryAnimals(index.all, prompt.rule, index.ancestry);
  const groups = inferredGroups(prompt.rule, index.groups, index.below);
  const ids = new Set([...matched, ...groups].map((a) => a.id));
  for (const id of prompt.include) if (index.db.has(id)) ids.add(id);
  for (const id of prompt.exclude) ids.delete(id);
  return ids;
}

/**
 * Keeps the best-known species up to the cap. Groups always stay (few, and the
 * easy answers; a hand-made group like "antelope" has no popularity figures),
 * and so do includes and the CR.
 */
function capped(ids: Set<string>, keep: ReadonlySet<string>, db: Db, max: number): string[] {
  const species = [...ids].filter((id) => db.get(id)!.animal.kind === 'species');
  if (species.length <= max) return [];
  const ranked = species.map((id) => candidate(id, db, ids)).sort(byPopularity);
  const out = ranked.slice(max).filter((c) => !keep.has(c.id));
  for (const c of out) ids.delete(c.id);
  return out.map((c) => c.id);
}

/**
 * The ids a prompt accepts; a problem for each include or exclude the
 * database lacks, and a warning for each answer left out.
 */
export function promptIds(
  prompt: PromptSource,
  day: DayPrompt,
  index: DbIndex,
  max = PROMPT_MAX_ANSWERS,
) {
  const { db } = index;
  const problems = [...prompt.include, ...prompt.exclude]
    .filter((id) => !db.has(id))
    .map((id) => `prompt ${prompt.id}: "${id}" (include or exclude) is not in the database`);
  const ids = matchedIds(prompt, index);
  const warnings: string[] = [];
  for (const id of ids) {
    const why = unusable(id, db);
    if (!why) continue;
    ids.delete(id);
    warnings.push(`prompt ${prompt.id}: "${id}" left out, ${why}`);
  }
  // What the cap cut still fits the rule: name-prefix shards leave these out, so
  // nobody is told such an animal "is not one that fits this prompt".
  const cut = capped(ids, new Set([...prompt.include, ...day.cr]), db, max);
  if (cut.length > 0)
    warnings.push(
      `prompt ${prompt.id}: ${cut.length} less known answers past the cap of ${max} left out`,
    );
  return { ids, problems, warnings, cut };
}

function candidate(id: string, db: Db, ids: ReadonlySet<string>): LevelCandidate {
  const { animal, popularity } = db.get(id)!;
  return {
    id,
    kind: animal.kind,
    popularity,
    groups: ancestorIds(id, db).filter((g) => ids.has(g)),
  };
}

/** Levels for a prompt's answers, most popular first. */
export function levelAnswers(
  ids: ReadonlySet<string>,
  prompt: PromptSource,
  day: DayPrompt,
  db: Db,
): LevelledAnswer[] {
  const candidates = [...ids].map((id) => candidate(id, db, ids));
  const levels = autoLevels({
    candidates,
    overrides: { ...prompt.levels, ...day.levels },
    cr: day.cr,
  });
  return candidates.sort(byPopularity).map((c) => ({ id: c.id, level: levels.get(c.id)! }));
}
