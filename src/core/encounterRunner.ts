// Runs the encounters for the game controller: times each question, judges the
// choice against the day's encounter, and says what happened on the bus.
import { ENCOUNTERS } from '@/config/encounters';
import type { Clock } from './clock';
import { currentEncounterIndex } from './encounter';
import type { GameBus } from './events';
import type { GameAction } from './game';
import { createRoundTimer } from './roundTimer';
import type { Scheduler } from './scheduler';
import type { Puzzle, RunState } from './types';

export interface EncounterRunnerDeps {
  readonly puzzle: Puzzle;
  readonly clock: Clock;
  readonly scheduler: Scheduler;
  readonly questionMs?: number;
  readonly getState: () => RunState;
  /** Applies an action; true if the state changed. */
  readonly dispatch: (action: GameAction) => boolean;
  readonly emit: GameBus['emit'];
  /** The next prompt's deadline, should the run move on to it. */
  readonly nextRoundEndsAt: () => number;
  /** The encounters after this prompt are over: the run went on (playing or finished). */
  readonly left: () => void;
}

export interface EncounterRunner {
  /** The run just reached an encounter: its question opens at once. */
  enter(): void;
  /** The player's choice (index) for the open question. */
  answer(choice: number): void;
  /** Moves on after an answer: the next encounter here, the next prompt, or the end. */
  next(): void;
  /** Picks a restored run back up inside an encounter. */
  resume(): void;
  dispose(): void;
}

export function createEncounterRunner(deps: EncounterRunnerDeps): EncounterRunner {
  const { puzzle, getState, dispatch, emit } = deps;
  const questionMs = deps.questionMs ?? ENCOUNTERS.questionMs;
  const timer = createRoundTimer(deps.scheduler);
  const now = () => deps.clock.now().getTime();
  const itemAt = (index: number | null) =>
    index === null ? undefined : puzzle.encounters?.[index];
  const total = () => getState().encounterAfter.length;

  /** Judges the open question; a timeout (null) is always wrong. */
  function settle(given: number | null) {
    const state = getState();
    const endsAt = state.encounterEndsAt;
    const index = currentEncounterIndex(state);
    const item = itemAt(index);
    if (index === null || endsAt === null || !item) return;
    // Background tabs delay timers, so an answer can arrive after the deadline
    // before the timeout has fired (time to look it up elsewhere): it is a timeout.
    const choice = now() >= endsAt ? null : given;
    const timeMs = Math.min(questionMs, Math.max(0, questionMs - (endsAt - now())));
    const correct = choice !== null && choice === item.answerIndex;
    if (!dispatch({ type: 'encounterAnswer', choice, correct, timeMs, animalId: item.animalId }))
      return;
    timer.cancel();
    const result = getState().encounterResults[index]!;
    emit('encounterAnswered', { index, total: total(), item, result });
  }

  /** Arms the open question's timer from the deadline in state. */
  function ask() {
    const state = getState();
    const index = currentEncounterIndex(state);
    const item = itemAt(index);
    const endsAt = state.encounterEndsAt;
    if (index === null || !item || endsAt === null) return;
    const left = endsAt - now();
    if (left <= 0) return settle(null);
    timer.start(left, () => settle(null));
    emit('encounterStarted', { index, total: total(), item, endsAt });
  }

  function next() {
    const moved = dispatch({
      type: 'encounterNext',
      endsAt: now() + questionMs,
      nextRoundEndsAt: deps.nextRoundEndsAt(),
    });
    if (!moved) return;
    if (getState().status === 'encounter') ask();
    else deps.left();
  }

  return {
    enter: next,
    answer: (choice) => settle(choice),
    next,
    resume() {
      const state = getState();
      if (state.encounterEndsAt !== null) {
        // A reload gives the open question its full time again, but only once.
        dispatch({ type: 'encounterResume', endsAt: now() + questionMs });
        return ask();
      }
      const index = currentEncounterIndex(state);
      const item = itemAt(index);
      const result = index === null ? undefined : state.encounterResults[index];
      if (index !== null && item && result) {
        emit('encounterAnswered', { index, total: total(), item, result });
      } else next(); // saved between the reveal and the question
    },
    dispose: () => timer.cancel(),
  };
}
