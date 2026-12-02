// The encounter phase of a run (status 'encounter', v3 Step 9): after the
// reveal of a prompt an encounter follows, its wild animal asks a timed
// question; once it is answered (or time runs out) the next encounter after
// the same prompt opens, or the run moves on to the next prompt or the end.
// Pure; game.ts routes the encounter actions here.
import type { AnimalId, EncounterResult, RunState } from './types';

export type EncounterAction =
  /**
   * Opens the next encounter after this prompt with its deadline, or, with none
   * left here, moves on: to the next prompt (its deadline) or the end.
   */
  | { readonly type: 'encounterNext'; readonly endsAt: number; readonly nextRoundEndsAt: number }
  /** An answer, or a timeout (choice null), to the open encounter. */
  | {
      readonly type: 'encounterAnswer';
      readonly choice: number | null;
      readonly correct: boolean;
      readonly timeMs: number;
      readonly animalId: AnimalId | null;
    }
  /** A reload found a question open: its timer starts again, once per encounter. */
  | { readonly type: 'encounterResume'; readonly endsAt: number };

/** Whether an encounter waits after the prompt last answered. */
export const encounterDue = (state: RunState): boolean =>
  state.encounterAfter[state.encounterResults.length] === state.results.length;

/** Index of the encounter open or just answered; null when there is none. */
export function currentEncounterIndex(state: RunState): number | null {
  if (state.status !== 'encounter') return null;
  if (state.encounterEndsAt !== null) return state.encounterResults.length;
  const last = state.encounterResults.length - 1;
  return last >= 0 && state.encounterAfter[last] === state.results.length ? last : null;
}

function next(state: RunState, endsAt: number, nextRoundEndsAt: number): RunState {
  if (state.encounterEndsAt !== null) return state; // a question is still open
  if (encounterDue(state)) {
    return { ...state, encounterEndsAt: endsAt, encounterRestarted: false };
  }
  return state.results.length < state.promptCount
    ? { ...state, status: 'playing', roundEndsAt: nextRoundEndsAt }
    : { ...state, status: 'finished' };
}

export function encounterReducer(state: RunState, action: EncounterAction): RunState {
  if (state.status !== 'encounter') return state;
  switch (action.type) {
    case 'encounterNext':
      return next(state, action.endsAt, action.nextRoundEndsAt);
    case 'encounterAnswer': {
      if (state.encounterEndsAt === null) return state;
      const result: EncounterResult = {
        choice: action.choice,
        correct: action.correct,
        timeMs: action.timeMs,
        animalId: action.animalId,
      };
      return {
        ...state,
        encounterResults: [...state.encounterResults, result],
        encounterEndsAt: null,
      };
    }
    case 'encounterResume':
      if (state.encounterEndsAt === null || state.encounterRestarted) return state;
      return { ...state, encounterEndsAt: action.endsAt, encounterRestarted: true };
  }
}

/** How many of the day's encounters follow prompts up to this one. */
const dueBy = (after: readonly number[], prompts: number) =>
  after.filter((a) => a <= prompts).length;

/**
 * Whether a saved run's encounter fields fit its status and its day's
 * encounters (`after`): the same list, every encounter of a prompt already
 * left behind answered, and a question open only inside an encounter.
 */
export function encounterFits(saved: RunState, after: readonly number[]): boolean {
  const same =
    saved.encounterAfter.length === after.length &&
    saved.encounterAfter.every((a, i) => a === after[i]);
  const answered = saved.encounterResults.length;
  if (!same || answered > after.length) return false;
  const done = saved.results.length;
  const open = saved.encounterEndsAt !== null;
  if (saved.status === 'encounter') {
    const fits = answered >= dueBy(after, done - 1) && answered <= dueBy(after, done);
    const openFits = Number.isFinite(saved.encounterEndsAt) && answered < dueBy(after, done);
    return fits && (!open || openFits);
  }
  if (open) return false;
  if (saved.status === 'finished') return answered === after.length;
  // Playing prompt done + 1: every encounter after the prompts so far is over.
  // Revealing prompt done: those after it haven't come yet.
  return answered === dueBy(after, saved.status === 'playing' ? done : done - 1);
}

/** Steps through the encounters: 3 each (asked, restarted by a reload, answered). */
export function encounterProgress(state: RunState): number {
  const open = state.encounterEndsAt === null ? 0 : state.encounterRestarted ? 2 : 1;
  return state.encounterResults.length * 3 + open;
}

export const sameEncounterResults = (
  a: readonly EncounterResult[],
  b: readonly EncounterResult[],
): boolean =>
  a.every((r, i) => {
    const o = b[i];
    return (
      o !== undefined &&
      o.choice === r.choice &&
      o.correct === r.correct &&
      o.timeMs === r.timeMs &&
      o.animalId === r.animalId
    );
  });
