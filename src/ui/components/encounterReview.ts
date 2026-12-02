// The Review's encounters (v3 Step 9): each question with the player's choice,
// the answer, the explanation, and the wild animal's description and link.
import type { Animal, AnimalId, EncounterItem, EncounterResult } from '@/core/types';
import { h } from '../dom';

export interface EncounterReviewLine {
  readonly item: EncounterItem;
  readonly result: EncounterResult;
  /** The wild animal; null for an older day's quiz question. */
  readonly animal: Animal | null;
}

/** The day's encounters with their answers, in order (answered ones only). */
export function encounterLines(
  items: readonly EncounterItem[],
  results: readonly EncounterResult[],
  animalOf: (id: AnimalId) => Animal | undefined,
): EncounterReviewLine[] {
  return results.flatMap((result, i) => {
    const item = items[i];
    if (!item) return [];
    const animal = item.animalId === null ? null : (animalOf(item.animalId) ?? null);
    return [{ item, result, animal }];
  });
}

const choiceText = (line: EncounterReviewLine) =>
  line.result.choice === null
    ? 'No answer (time ran out)'
    : (line.item.choices[line.result.choice] ?? '');

function about(animal: Animal | null): HTMLElement | null {
  if (!animal?.description && !animal?.wiki) return null;
  return h(
    'p',
    { class: 'review__about' },
    animal.description ? `${animal.description} ` : '',
    animal.wiki
      ? h(
          'a',
          { href: animal.wiki, target: '_blank', rel: 'noopener', class: 'answer__wiki' },
          'Read more on Wikipedia',
        )
      : null,
  );
}

function row(line: EncounterReviewLine): HTMLElement {
  const { item, result, animal } = line;
  const mark = result.correct ? '✅' : '❌';
  return h(
    'li',
    { class: result.correct ? 'review__encounter review__encounter--won' : 'review__encounter' },
    h('p', { class: 'review__who' }, `${mark} ${animal ? animal.display : 'Bonus question'}`),
    h('p', { class: 'review__question' }, item.question),
    h('p', {}, 'You: ', h('strong', {}, choiceText(line))),
    result.correct
      ? null
      : h('p', {}, 'Answer: ', h('strong', {}, item.choices[item.answerIndex] ?? '')),
    h('p', { class: 'review__explanation' }, item.explanation),
    about(animal),
  );
}

/** The encounters under the prompts; nothing on a day without any. */
export function encounterReview(lines: readonly EncounterReviewLine[]): HTMLElement | null {
  if (lines.length === 0) return null;
  return h(
    'section',
    { class: 'review__encounters', 'aria-labelledby': 'review-encounters' },
    h('h3', { class: 'section-title section-title--sm', id: 'review-encounters' }, 'Encounters'),
    h('ul', { class: 'review__encounter-list' }, ...lines.map(row)),
  );
}
