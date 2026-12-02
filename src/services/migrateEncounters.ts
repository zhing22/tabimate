// Save migration 6 to 7 (v3 Step 9): the bonus quiz became encounters. A run's
// bonusCount questions all followed its last prompt, so they become that many
// encounters after it; a true answer is choice 0 ("True"), false choice 1, a
// timeout stays null; the quiz had no animals. Status 'bonus' is 'encounter'.
import { isObject } from './saveGuards';

type Json = Record<string, unknown>;

const choiceOf = (answer: unknown): number | null =>
  answer === true ? 0 : answer === false ? 1 : null;

const asEncounterResult = (r: unknown): unknown =>
  isObject(r)
    ? { choice: choiceOf(r.answer), correct: r.correct, timeMs: r.timeMs, animalId: null }
    : r;

/** A run with bonus fields as one with encounter fields; anything else unchanged. */
export function bonusToEncounters(run: unknown): unknown {
  if (!isObject(run) || !('bonusCount' in run)) return run;
  const { bonusCount, bonusResults, bonusEndsAt, ...rest } = run;
  const count = Number.isInteger(bonusCount) ? Number(bonusCount) : -1;
  return {
    ...rest,
    status: rest.status === 'bonus' ? 'encounter' : rest.status,
    // A count that isn't one leaves a list the guard refuses, as it refused the old run.
    encounterAfter: count >= 0 ? Array<unknown>(count).fill(rest.promptCount) : null,
    encounterResults: Array.isArray(bonusResults) ? bonusResults.map(asEncounterResult) : null,
    encounterEndsAt: bonusEndsAt,
    encounterRestarted: false,
  };
}

export function addEncounters(data: Json): Json {
  if (!isObject(data.runs)) return data;
  const runs = Object.fromEntries(
    Object.entries(data.runs).map(([key, run]) => [key, bonusToEncounters(run)]),
  );
  return { ...data, runs };
}
