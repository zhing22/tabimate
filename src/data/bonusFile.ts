// An older day's bonus quiz (Sunday Deep Dive, before V3_FROM), for the puzzle
// source: each true-or-false question plays as an encounter after the last
// prompt, with no animal. A missing file means no quiz.
import { BONUS, isQuizDay } from '@/config/bonus';
import type { DateKey, EncounterItem } from '@/core/types';
import { MISSING, type JsonLoader } from './jsonLoader';
import { validateBonus, type QuizItem } from './validateBonus';

export const bonusFile = (key: DateKey): string => `data/bonus/${key}.json`;

/** A quiz question as an encounter after prompt `afterPrompt`. */
export const quizEncounter = (q: QuizItem, afterPrompt: number): EncounterItem => ({
  afterPrompt,
  animalId: null,
  question: q.statement,
  choices: BONUS.choices,
  answerIndex: q.answer ? 0 : 1,
  explanation: q.explanation,
});

/** The quiz as encounters after the last prompt, on an older quiz day with a file; else null. */
export async function loadBonus(
  loader: JsonLoader,
  key: DateKey,
  promptCount: number,
): Promise<readonly EncounterItem[] | null> {
  if (!isQuizDay(key)) return null;
  const file = bonusFile(key);
  const json = await loader.load(file);
  if (json === MISSING) return null;
  return validateBonus(json, file, key).map((q) => quizEncounter(q, promptCount));
}
