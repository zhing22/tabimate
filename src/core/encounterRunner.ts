// Runs the encounters for the game controller: times each question, judges the
// choice against the day's encounter, and says what happened on the bus.
import { ENCOUNTERS } from '@/config/encounters';
import type { Clock } from './clock';
import { currentEncounterIndex } from './encounter';
import type { GameBus } from './events';
import type { GameAction } from './game';
import { createRoundTimer, type RoundTimer } from './roundTimer';
import type { Scheduler } from './scheduler';
import type { Puzzle, RunState } from './types';

export interface EncounterRunnerDeps {
  readonly puzzle: Puzzle;
  readonly clock: Clock;
  readonly scheduler: Scheduler;
  readonly questionMs?: number | undefined;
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

/** What the steps share: the deps, the question's length and its timer. */
interface Run extends EncounterRunnerDeps {
  readonly questionMs: number;
  readonly timer: RoundTimer;
}

const now = (run: Run) => run.clock.now().getTime();

/** The open (or just answered) encounter: its index and item, or null. */
function current(run: Run) {
  const index = currentEncounterIndex(run.getState());
  const item = index === null ? undefined : run.puzzle.encounters?.[index];
  return index === null || !item
    ? null
    : { index, item, total: run.getState().encounterAfter.length };
}

/** Judges the open question; a timeout (null) is always wrong. */
function settle(run: Run, given: number | null) {
  const endsAt = run.getState().encounterEndsAt;
  const open = current(run);
  if (!open || endsAt === null) return;
  // Background tabs delay timers, so an answer can arrive after the deadline
  // before the timeout has fired (time to look it up elsewhere): it is a timeout.
  const choice = now(run) >= endsAt ? null : given;
  const timeMs = Math.min(run.questionMs, Math.max(0, run.questionMs - (endsAt - now(run))));
  const correct = choice !== null && choice === open.item.answerIndex;
  const { animalId } = open.item;
  if (!run.dispatch({ type: 'encounterAnswer', choice, correct, timeMs, animalId })) return;
  run.timer.cancel();
  const result = run.getState().encounterResults[open.index]!;
  run.emit('encounterAnswered', { ...open, result });
}

/** Arms the open question's timer from the deadline in state. */
function ask(run: Run) {
  const endsAt = run.getState().encounterEndsAt;
  const open = current(run);
  if (!open || endsAt === null) return;
  const left = endsAt - now(run);
  if (left <= 0) return settle(run, null);
  run.timer.start(left, () => settle(run, null));
  run.emit('encounterStarted', { ...open, endsAt });
}

/** The next encounter after this prompt, else on to the next prompt or the end. */
function next(run: Run) {
  const moved = run.dispatch({
    type: 'encounterNext',
    endsAt: now(run) + run.questionMs,
    nextRoundEndsAt: run.nextRoundEndsAt(),
  });
  if (!moved) return;
  if (run.getState().status === 'encounter') ask(run);
  else run.left();
}

/** A restored run inside an encounter: its question again, its answer, or the question still to open. */
function resume(run: Run) {
  const state = run.getState();
  if (state.encounterEndsAt !== null) {
    // A reload gives the open question its full time again, but only once.
    run.dispatch({ type: 'encounterResume', endsAt: now(run) + run.questionMs });
    return ask(run);
  }
  const open = current(run);
  const result = open ? state.encounterResults[open.index] : undefined;
  if (open && result) run.emit('encounterAnswered', { ...open, result });
  else next(run); // saved between the reveal and the question
}

export function createEncounterRunner(deps: EncounterRunnerDeps): EncounterRunner {
  const run: Run = {
    ...deps,
    questionMs: deps.questionMs ?? ENCOUNTERS.questionMs,
    timer: createRoundTimer(deps.scheduler),
  };
  return {
    enter: () => next(run),
    answer: (choice) => settle(run, choice),
    next: () => next(run),
    resume: () => resume(run),
    dispose: () => run.timer.cancel(),
  };
}
