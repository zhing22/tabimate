// Bank entries as prompt sources (v3 Step 8): what npm run prompts:bank writes,
// each checked by the reader every prompt file must pass, so a misspelt trait
// or value fails here, before any file is written. Pure.
import { BANK_DIFFICULTY, SPECIFIC_BELOW, type PromptDifficulty } from '../../src/config/days.ts';
import { readPromptSource, type PromptSource } from '../days/sources.ts';
import type { BankEntry } from './rules.ts';

/** A new prompt's difficulty from its answer count (BANK_DIFFICULTY). */
export const difficultyOf = (answers: number): PromptDifficulty =>
  answers >= BANK_DIFFICULTY.easyFrom
    ? 'easy'
    : answers >= BANK_DIFFICULTY.mediumFrom
      ? 'medium'
      : 'hard';

/** Narrow by design: the data can't reach SPECIFIC_BELOW answers. */
export const isSpecific = (answers: number): boolean => answers < SPECIFIC_BELOW;

/** The entry's prompt file, as JSON (before the data sets difficulty and specific). */
export const entryJson = (e: BankEntry, category: string) => ({
  id: e.id,
  text: e.text,
  category,
  difficulty: e.difficulty ?? 'easy',
  rule: e.rule,
  include: [],
  exclude: [],
  levels: {},
  specific: false,
  tags: e.tags ?? [],
});

/** The entry, read back as every prompt file is: throws a DataError naming the field. */
export const checkedSource = (e: BankEntry, category: string): PromptSource =>
  readPromptSource(entryJson(e, category), `bank: ${category}/${e.id}`, e.id);

/** What a new file holds once its reach is known. */
export function newPromptJson(e: BankEntry, category: string, answers: number) {
  return {
    ...entryJson(e, category),
    difficulty: e.difficulty ?? difficultyOf(answers),
    specific: isSpecific(answers),
  };
}

/** Every entry's id once across the bank, or the first one seen twice. */
export function duplicateId(bank: readonly { entries: readonly BankEntry[] }[]): string | null {
  const seen = new Set<string>();
  for (const e of bank.flatMap((c) => c.entries)) {
    if (seen.has(e.id)) return e.id;
    seen.add(e.id);
  }
  return null;
}
