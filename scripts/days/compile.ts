// One day's bundle from its sources (v3 Step 6): each prompt's rule over the
// database, levelled, assembled (bundleJson.ts), then read back with the
// game's own bundle reader and the name check validate-data runs, so a bundle
// the compiler writes is one the game accepts. Pure: files are read by the caller.
import { nameCollisions } from '../../src/data/checkNames.ts';
import { dayBundleFile, readDayBundle } from '../../src/data/dayBundle.ts';
import { indexDb, levelAnswers, promptIds, type Db, type DbIndex } from './answers.ts';
import { bundleJson, type CompiledPrompt } from './bundleJson.ts';
import type { DaySource, PromptSource } from './sources.ts';

export interface CompileInput {
  readonly day: DaySource;
  readonly prompts: ReadonlyMap<string, PromptSource>;
  readonly db: Db;
  readonly catalogue: ReadonlySet<string>;
  readonly palettes: Readonly<Record<string, unknown>>;
  /** The database indexed for the rules (indexDb; pass it in to share it across days). */
  readonly index?: DbIndex;
}

export interface Compiled {
  readonly bundle: ReturnType<typeof bundleJson> & { readonly encounters?: unknown };
  readonly problems: string[];
  readonly warnings: string[];
}

function compilePrompts(
  input: CompileInput,
  index: DbIndex,
  problems: string[],
  warnings: string[],
): CompiledPrompt[] {
  return input.day.prompts.flatMap((dayPrompt) => {
    const source = input.prompts.get(dayPrompt.promptId);
    if (!source) {
      problems.push(`db/prompts/${dayPrompt.promptId}.json does not exist`);
      return [];
    }
    const { ids, problems: found, warnings: noted } = promptIds(source, dayPrompt, index);
    problems.push(...found);
    warnings.push(...noted);
    for (const id of dayPrompt.cr.filter((id) => !ids.has(id))) {
      problems.push(`prompt ${source.id}: the CR "${id}" is not one of its answers`);
    }
    if (ids.size === 0) problems.push(`prompt ${source.id}: no animal matches its rule`);
    return [
      {
        id: source.id,
        text: source.text,
        category: source.category,
        answers: levelAnswers(ids, source, dayPrompt, input.db),
      },
    ];
  });
}

export function compileDay(input: CompileInput): Compiled {
  const problems: string[] = [];
  const warnings: string[] = [];
  const index = input.index ?? indexDb(input.db);
  const prompts = compilePrompts(input, index, problems, warnings);
  const { date } = input.day;
  const { encounters } = input.day;
  const bundle = {
    ...bundleJson(
      { date, prompts, db: input.db, catalogue: input.catalogue, palettes: input.palettes },
      (m) => warnings.push(m),
    ),
    ...(encounters.length > 0 ? { encounters } : {}),
  };
  if (input.day.encountersDraft) {
    problems.push(
      'its encounters are a draft: review them in the day editor, then remove "encountersDraft"',
    );
  }
  if (problems.length > 0) return { bundle, problems, warnings };
  try {
    const day = readDayBundle(bundle, {
      file: dayBundleFile(date),
      key: date,
      warn: (m) => warnings.push(m),
    });
    problems.push(...nameCollisions(day.puzzle, day.animals));
  } catch (error) {
    problems.push(error instanceof Error ? error.message : String(error));
  }
  return { bundle, problems, warnings };
}

/** The animals a day's prompts matched but PROMPT_MAX_ANSWERS cut: they fit, but aren't answers. */
export function cutIds(
  day: DaySource,
  prompts: ReadonlyMap<string, PromptSource>,
  index: DbIndex,
): Set<string> {
  const out = new Set<string>();
  for (const dayPrompt of day.prompts) {
    const source = prompts.get(dayPrompt.promptId);
    if (source) for (const id of promptIds(source, dayPrompt, index).cut) out.add(id);
  }
  return out;
}
