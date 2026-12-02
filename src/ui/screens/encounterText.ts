// What an encounter says (v3 Step 9): its heading and the verdict after an
// answer, shared by the screen and what screen readers hear.
import type { Animal, EncounterItem, EncounterResult } from '@/core/types';

/** The heading: who appeared (or, on an older day, the quiz question's number). */
export const encounterTitle = (props: {
  readonly wild: Animal | null;
  readonly view: { readonly index: number; readonly total: number };
}): string =>
  props.wild
    ? `A wild ${props.wild.display} appeared!`
    : `Bonus question ${props.view.index + 1} of ${props.view.total}`;

/** What the player hears and sees after answering. */
export function verdict(result: EncounterResult, item: EncounterItem, wild: string | null) {
  const answer = item.choices[item.answerIndex] ?? '';
  if (result.correct) return wild ? 'Befriended!' : 'Right!';
  const fled = wild ? `The ${wild} fled. ` : '';
  return result.choice === null ? `${fled}Time's up: ${answer}.` : `${fled}It was ${answer}.`;
}
