// A compiled day's encounters (v3 Step 9; the bundle's "encounters"): one per
// ENCOUNTER_AFTER entry, in order, each a wild animal that is an EN answer of
// the prompt it follows (never its CR) with ENCOUNTERS.choices distinct
// choices and a short explanation. Shared by readDayBundle and the compiler.
import { ENCOUNTER_AFTER, ENCOUNTERS } from '@/config/encounters';
import type { EncounterItem, Puzzle } from '@/core/types';
import { field, item, type JsonReader } from './jsonReader';

/** Words in a line of text, for the explanation limits. */
export const wordCount = (text: string): number => text.trim().split(/\s+/).length;

/** Why this animal can't be the wild one after `prompt`; null when it can. */
export function wildAnimalProblem(puzzle: Puzzle, prompt: number, animalId: string) {
  const answer = puzzle.prompts[prompt - 1]?.answers.find((a) => a.animalId === animalId);
  if (!answer) return `"${animalId}" is not an answer of prompt ${prompt}`;
  return answer.level === ENCOUNTERS.animalLevel
    ? null
    : `"${animalId}" must be an EN answer of prompt ${prompt} (it is level ${answer.level})`;
}

function readChoices(r: JsonReader, value: unknown, path: string): readonly string[] {
  const choices = r.stringArray(value, path);
  if (choices.length !== ENCOUNTERS.choices) {
    r.fail(path, `must have exactly ${ENCOUNTERS.choices} choices (got ${choices.length})`);
  }
  const keys = choices.map((c) => c.trim().toLowerCase());
  if (new Set(keys).size !== keys.length) r.fail(path, 'must all differ');
  return choices;
}

function readItem(r: JsonReader, value: unknown, path: string, puzzle: Puzzle): EncounterItem {
  const o = r.object(value, path);
  const afterPrompt = r.integer(o.afterPrompt, field(path, 'afterPrompt'));
  const animalId = r.string(o.animalId, field(path, 'animalId'));
  const problem = wildAnimalProblem(puzzle, afterPrompt, animalId);
  if (problem) r.fail(field(path, 'animalId'), problem);
  const choices = readChoices(r, o.choices, field(path, 'choices'));
  const answerIndex = r.integer(o.answerIndex, field(path, 'answerIndex'));
  if (answerIndex < 0 || answerIndex >= choices.length) {
    r.fail(field(path, 'answerIndex'), `must be 0 to ${choices.length - 1}`);
  }
  const explanation = r.string(o.explanation, field(path, 'explanation'));
  if (wordCount(explanation) > ENCOUNTERS.explanationWords) {
    r.fail(field(path, 'explanation'), `must be ${ENCOUNTERS.explanationWords} words or fewer`);
  }
  const question = r.string(o.question, field(path, 'question'));
  return { afterPrompt, animalId, question, choices, answerIndex, explanation };
}

export function readEncounters(
  r: JsonReader,
  value: unknown,
  puzzle: Puzzle,
): readonly EncounterItem[] {
  const items = r.array(value, 'encounters');
  const after = items.map((v, i) => r.object(v, item('encounters', i)).afterPrompt);
  if (after.length !== ENCOUNTER_AFTER.length || after.some((a, i) => a !== ENCOUNTER_AFTER[i])) {
    r.fail('encounters', `must follow prompts ${ENCOUNTER_AFTER.join(', ')}, one each, in order`);
  }
  return items.map((v, i) => readItem(r, v, item('encounters', i), puzzle));
}
