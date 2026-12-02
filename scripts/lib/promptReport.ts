// The prompt bank's part of the content report (v3 Step 8): each prompt's
// answers and level spread, its specific flag, and what needs a person: a
// prompt that isn't specific under SPECIFIC_BELOW answers, one with none, and
// a day source whose CR is a group. Pure: the caller works out the rows.
import { SPECIFIC_BELOW } from '../../src/config/days.ts';
import type { AnswerLevel } from '../../src/config/levels.ts';

export interface PromptRow {
  readonly id: string;
  readonly category: string;
  readonly difficulty: string;
  readonly specific: boolean;
  /** What the rule reaches, before PROMPT_MAX_ANSWERS. */
  readonly answers: number;
  /** Answers per automatic level (no CR), as played. */
  readonly levels: Readonly<Partial<Record<AnswerLevel, number>>>;
}

/** A day's CR that is a group: never a fair prize (a group is the easy answer). */
export interface GroupCr {
  readonly date: string;
  readonly promptId: string;
  readonly cr: string;
}

const spread = (levels: PromptRow['levels']) =>
  ([1, 2, 3, 4] as const).map((l) => String(levels[l] ?? 0).padStart(5)).join('');

export function promptReport(rows: readonly PromptRow[], groupCrs: readonly GroupCr[]): string[] {
  const lines = ['', 'Prompts (answers before the cap; levels LC NT VU EN as played):'];
  lines.push(
    `  ${'id'.padEnd(34)} ${'category'.padEnd(13)} ${'diff'.padEnd(6)} spec  answers   LC   NT   VU   EN`,
  );
  for (const r of [...rows].sort(
    (a, b) => a.category.localeCompare(b.category) || a.id.localeCompare(b.id),
  )) {
    lines.push(
      `  ${r.id.padEnd(34)} ${r.category.padEnd(13)} ${r.difficulty.padEnd(6)} ${(r.specific ? 'yes' : '').padEnd(4)} ${String(r.answers).padStart(7)}${spread(r.levels)}`,
    );
  }
  lines.push('', 'Prompt warnings:');
  const warn = (text: string) => lines.push(`  - ${text}`);
  for (const r of rows) {
    if (r.answers === 0) warn(`${r.id}: no answers at all (the data can't reach it yet)`);
    else if (!r.specific && r.answers < SPECIFIC_BELOW) {
      warn(`${r.id}: not specific, but only ${r.answers} answers (under ${SPECIFIC_BELOW})`);
    }
  }
  for (const g of groupCrs) warn(`${g.date} ${g.promptId}: the CR "${g.cr}" is a group`);
  if (lines.at(-1) === 'Prompt warnings:') lines.push('  none');
  return lines;
}
