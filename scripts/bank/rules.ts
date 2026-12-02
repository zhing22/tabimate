// Building blocks for the prompt bank (v3 Step 8): short ways to write the
// core/traits.ts rules each bank entry uses.
import type { PromptDifficulty } from '../../src/config/days.ts';
import type { AnimalFilter, NameRule } from '../../src/core/traits.ts';

export interface BankEntry {
  readonly id: string;
  readonly text: string;
  readonly rule: AnimalFilter;
  /** Water prompts suit Fishy Friday. */
  readonly tags?: readonly string[];
  /** Set by hand; otherwise from the answer count (prompt-bank.ts). */
  readonly difficulty?: PromptDifficulty;
}

export const eq = (trait: string, value: string | number | boolean): AnimalFilter =>
  ({ op: 'equals', trait, value }) as AnimalFilter;
export const inc = (trait: string, value: string): AnimalFilter =>
  ({ op: 'includes', trait, value }) as AnimalFilter;
export const and = (...filters: AnimalFilter[]): AnimalFilter => ({ op: 'and', filters });
export const or = (...filters: AnimalFilter[]): AnimalFilter => ({ op: 'or', filters });
export const not = (filter: AnimalFilter): AnimalFilter => ({ op: 'not', filter });
export const under = (group: string): AnimalFilter => ({ op: 'under', group });
export const ids = (...list: string[]): AnimalFilter => ({ op: 'ids', ids: list });
export const name = (rule: NameRule): AnimalFilter => ({ op: 'name', name: rule });
export const range = (trait: string, min?: number, max?: number): AnimalFilter =>
  ({
    op: 'range',
    trait,
    ...(min === undefined ? {} : { min }),
    ...(max === undefined ? {} : { max }),
  }) as AnimalFilter;
export const cls = (value: string) => eq('class', value);

/** An entry; `water` marks it for Fishy Friday. */
export const entry = (
  id: string,
  text: string,
  rule: AnimalFilter,
  extra: { water?: boolean; difficulty?: PromptDifficulty } = {},
): BankEntry => ({
  id,
  text,
  rule,
  ...(extra.water ? { tags: ['water'] } : {}),
  ...(extra.difficulty ? { difficulty: extra.difficulty } : {}),
});

/** "a"/"an" before a word. */
export const article = (word: string) => `${/^[aeiou]/i.test(word) ? 'an' : 'a'} ${word}`;
