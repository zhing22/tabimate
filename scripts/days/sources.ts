// The hand-written inputs of a compiled day (v3 Step 6):
//   db/prompts/{id}.json     a prompt as a rule over the database
//   puzzles-src/{date}.json  a day: which prompts, each one's CR and day-only levels
// Read and checked here; scripts/days/compile.ts turns them into a bundle.
import {
  MAX_OVERRIDE_LEVEL,
  PROMPT_DIFFICULTIES,
  type PromptDifficulty,
} from '../../src/config/days.ts';
import type { AnswerLevel } from '../../src/config/levels.ts';
import type { AnimalFilter } from '../../src/core/traits.ts';
import type { EncounterItem } from '../../src/core/types.ts';
import { createJsonReader, field, item, type JsonReader } from '../../src/data/jsonReader.ts';
import { slug } from '../../src/data/readAnimal.ts';
import { readFilter } from '../../src/data/readFilter.ts';
import { readEncounterSources } from './encounterSources.ts';

export interface PromptSource {
  readonly id: string;
  readonly text: string;
  /** A free label for planning ("diet", "colour", "place"). */
  readonly category: string;
  readonly difficulty: PromptDifficulty;
  readonly rule: AnimalFilter;
  /** Added whatever the rule says. */
  readonly include: readonly string[];
  /** Left out whatever the rule says. */
  readonly exclude: readonly string[];
  /** Hand-set levels, 1 to MAX_OVERRIDE_LEVEL. */
  readonly levels: Readonly<Record<string, AnswerLevel>>;
  /**
   * Narrow by design (v3 Step 8): the data can't reach 2,000 answers, and that is
   * expected. The content report flags any prompt that isn't, under 2,000.
   */
  readonly specific: boolean;
  /** Free labels for planning: "water" prompts suit Fishy Friday (scripts/schedule-days.ts). */
  readonly tags: readonly string[];
}

export interface DayPrompt {
  readonly promptId: string;
  /** The top answers, hand-picked: 1, or up to the theme's maxCR. */
  readonly cr: readonly string[];
  /** Day-only levels, over the prompt's own. */
  readonly levels: Readonly<Record<string, AnswerLevel>>;
}

export interface DaySource {
  readonly date: string;
  readonly prompts: readonly DayPrompt[];
  /**
   * Planned by scripts/schedule-days.ts with suggested CRs, not yet confirmed by
   * a person: the compiler refuses it until the flag is gone (v3 Step 8).
   */
  readonly draft: boolean;
  /** The wild encounters (v3 Step 9; none until drafted by npm run encounters:draft). */
  readonly encounters: readonly EncounterItem[];
  /** Drafted, not yet reviewed in the day editor: the compiler refuses the day until then. */
  readonly encountersDraft: boolean;
}

const OVERRIDE_LEVELS = Array.from(
  { length: MAX_OVERRIDE_LEVEL },
  (_, i) => (i + 1) as AnswerLevel,
);

function levelMap(r: JsonReader, value: unknown, path: string): Record<string, AnswerLevel> {
  if (value === undefined) return {};
  const o = r.object(value, path);
  return Object.fromEntries(
    Object.entries(o).map(([id, level]) => [id, r.oneOf(level, OVERRIDE_LEVELS, field(path, id))]),
  );
}

const ids = (r: JsonReader, value: unknown, path: string): string[] =>
  value === undefined ? [] : r.array(value, path).map((v, i) => slug(r, v, item(path, i)));

export function readPromptSource(json: unknown, file: string, expectedId?: string): PromptSource {
  const r = createJsonReader(file);
  const o = r.object(json, '');
  const id = slug(r, o.id, 'id');
  if (expectedId !== undefined && id !== expectedId)
    r.fail('id', `must match the file name "${expectedId}"`);
  return {
    id,
    text: r.string(o.text, 'text'),
    category: r.string(o.category, 'category'),
    difficulty: r.oneOf(o.difficulty, PROMPT_DIFFICULTIES, 'difficulty'),
    rule: readFilter(r, o.rule, 'rule'),
    include: ids(r, o.include, 'include'),
    exclude: ids(r, o.exclude, 'exclude'),
    levels: levelMap(r, o.levels, 'levels'),
    specific: o.specific === undefined ? false : r.boolean(o.specific, 'specific'),
    tags: ids(r, o.tags, 'tags'),
  };
}

export function readDaySource(json: unknown, file: string, expectedDate: string): DaySource {
  const r = createJsonReader(file);
  const o = r.object(json, '');
  const date = r.string(o.date, 'date');
  if (date !== expectedDate) r.fail('date', `must match the file name "${expectedDate}"`);
  const prompts = r.array(o.prompts, 'prompts').map((value, i) => {
    const path = item('prompts', i);
    const p = r.object(value, path);
    return {
      promptId: slug(r, p.promptId, field(path, 'promptId')),
      cr: ids(r, p.cr, field(path, 'cr')),
      levels: levelMap(r, p.levels, field(path, 'levels')),
    };
  });
  const draft = o.draft === undefined ? false : r.boolean(o.draft, 'draft');
  const encountersDraft =
    o.encountersDraft === undefined ? false : r.boolean(o.encountersDraft, 'encountersDraft');
  return {
    date,
    prompts,
    draft,
    encounters: readEncounterSources(r, o.encounters),
    encountersDraft,
  };
}
