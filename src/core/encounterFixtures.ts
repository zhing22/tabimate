// Test fixtures for encounters: a three-prompt day with an encounter after
// prompt 1 and two after prompt 3 (the shape an older quiz day takes), and
// helpers that play it with the pure reducer.
import { createRunState, gameReducer, type GameAction } from './game';
import { PROMPT } from './matcher/testFixtures';
import type { EncounterItem, EncounterResult, Puzzle, RunState } from './types';

export const encounterItem = (afterPrompt: number, answerIndex = 0): EncounterItem => ({
  afterPrompt,
  animalId: 'tiger',
  question: `Q after ${afterPrompt}`,
  choices: ['A', 'B', 'C', 'D'],
  answerIndex,
  explanation: 'Because.',
});

export const encounterDay: Puzzle = {
  date: '2026-12-09',
  number: 40,
  prompts: ['p1', 'p2', 'p3'].map((id) => ({ ...PROMPT, id })),
  encounters: [encounterItem(1), encounterItem(3, 1), encounterItem(3, 2)],
};

export const encounterResult = (correct: boolean): EncounterResult => ({
  choice: correct ? 0 : 1,
  correct,
  timeMs: 1,
  animalId: 'tiger',
});

const submit = (promptId: string): GameAction => ({
  type: 'submit',
  promptId,
  match: { level: 2, animalId: 'platypus', strategy: 'exact', input: 'x' },
  timeMs: 1,
});

/** Plays prompt `n` (1-based) from its start up to the end of its reveal. */
export const playPrompt = (state: RunState, n: number): RunState =>
  [submit(`p${n}`), { type: 'revealDone', nextRoundEndsAt: 1_000 * n } as const].reduce(
    gameReducer,
    state,
  );

/** The day started and its first prompt played: the first encounter waits. */
export const atFirstEncounter = (puzzle: Puzzle = encounterDay): RunState =>
  playPrompt(gameReducer(createRunState(puzzle), { type: 'start', roundEndsAt: 10 }), 1);

/** Opens the waiting encounter and answers it. */
export function winOrLose(state: RunState, correct: boolean, endsAt = 500): RunState {
  const asked = gameReducer(state, { type: 'encounterNext', endsAt, nextRoundEndsAt: 900 });
  return gameReducer(asked, { type: 'encounterAnswer', ...encounterResult(correct) });
}
