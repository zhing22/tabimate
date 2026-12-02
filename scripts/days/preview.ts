// What the day editor shows for a prompt as it is built (v3 Step 8, through
// the dev API): its answers by popularity with their levels, how many the rule
// reaches before the cap, and the level split, from the real compiler. Pure.
import type { AnswerLevel } from '../../src/config/levels.ts';
import { levelAnswers, promptIds, type DbIndex } from './answers.ts';
import type { DayPrompt, PromptSource } from './sources.ts';

export interface PreviewRow {
  readonly id: string;
  readonly display: string;
  readonly kind: 'group' | 'species';
  readonly level: AnswerLevel;
}

export interface Preview {
  /** Every answer the rule reaches, before PROMPT_MAX_ANSWERS. */
  readonly reach: number;
  /** Answers per level, as played. */
  readonly levels: Readonly<Partial<Record<AnswerLevel, number>>>;
  /** The answers, most popular first. */
  readonly rows: readonly PreviewRow[];
  readonly problems: readonly string[];
  readonly warnings: readonly string[];
}

export function previewPrompt(source: PromptSource, day: DayPrompt, index: DbIndex): Preview {
  const reach = promptIds(source, day, index, Infinity).ids.size;
  const { ids, problems, warnings } = promptIds(source, day, index);
  const levels: Partial<Record<AnswerLevel, number>> = {};
  const rows = levelAnswers(ids, source, day, index.db).map(({ id, level }) => {
    levels[level] = (levels[level] ?? 0) + 1;
    const { display, kind } = index.db.get(id)!.animal;
    return { id, display, kind, level };
  });
  const missingCr = day.cr.filter((id) => !ids.has(id));
  return {
    reach,
    levels,
    rows,
    problems: [...problems, ...missingCr.map((id) => `the CR "${id}" is not one of its answers`)],
    warnings,
  };
}
