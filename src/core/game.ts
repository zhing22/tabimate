import { encounterDue, encounterReducer, type EncounterAction } from './encounter';
import type { GameMode, MatchResult, PromptId, Puzzle, RoundResult, RunState } from './types';

// start and revealDone carry the next round's deadline, so a playing state is
// never without one (a save taken at any moment can be resumed fairly).
export type GameAction =
  | { readonly type: 'start'; readonly roundEndsAt: number }
  | {
      readonly type: 'submit';
      readonly promptId: PromptId;
      readonly match: MatchResult;
      readonly timeMs: number;
    }
  | { readonly type: 'timeout'; readonly promptId: PromptId; readonly timeMs: number }
  | { readonly type: 'revealDone'; readonly nextRoundEndsAt: number }
  /** The player focused the answer box: the countdown starts now, if that is sooner. */
  | { readonly type: 'beginTimer'; readonly roundEndsAt: number }
  | { readonly type: 'restore'; readonly state: RunState }
  | EncounterAction;

/** A fresh, not yet started run of `puzzle`. */
export function createRunState(puzzle: Puzzle, mode: GameMode = 'daily'): RunState {
  return {
    mode,
    puzzleDate: puzzle.date,
    promptCount: puzzle.prompts.length,
    results: [],
    status: 'idle',
    roundEndsAt: null,
    encounterAfter: (puzzle.encounters ?? []).map((e) => e.afterPrompt),
    encounterResults: [],
    encounterEndsAt: null,
    encounterRestarted: false,
  };
}

/** Index of the round being played or revealed; null when idle or finished. */
export function currentRoundIndex(state: RunState): number | null {
  if (state.status === 'playing') return state.results.length;
  if (state.status === 'revealing') return state.results.length - 1;
  return null;
}

const timedOut = (): MatchResult => ({ level: 0, animalId: null, strategy: null, input: '' });

function answer(state: RunState, result: RoundResult): RunState {
  if (state.status !== 'playing' || state.results.length >= state.promptCount) return state;
  return {
    ...state,
    status: 'revealing',
    results: [...state.results, result],
    roundEndsAt: null,
  };
}

/**
 * The only way a run changes. Illegal actions for the current status return
 * the same state object, so callers can tell nothing happened.
 */
export function gameReducer(state: RunState, action: GameAction): RunState {
  switch (action.type) {
    case 'start':
      if (state.status !== 'idle') return state;
      return { ...state, status: 'playing', roundEndsAt: action.roundEndsAt };
    case 'submit':
      return answer(state, {
        promptId: action.promptId,
        match: action.match,
        timeMs: action.timeMs,
      });
    case 'timeout':
      return answer(state, { promptId: action.promptId, match: timedOut(), timeMs: action.timeMs });
    case 'revealDone':
      if (state.status !== 'revealing') return state;
      // An encounter after this prompt comes first (encounter.ts moves on after it).
      if (encounterDue(state)) return { ...state, status: 'encounter', roundEndsAt: null };
      if (state.results.length < state.promptCount) {
        return { ...state, status: 'playing', roundEndsAt: action.nextRoundEndsAt };
      }
      return { ...state, status: 'finished', roundEndsAt: null };
    case 'beginTimer':
      if (state.status !== 'playing' || state.roundEndsAt === null) return state;
      if (action.roundEndsAt >= state.roundEndsAt) return state;
      return { ...state, roundEndsAt: action.roundEndsAt };
    case 'restore':
      return state.status === 'idle' ? action.state : state;
    case 'encounterNext':
    case 'encounterAnswer':
    case 'encounterResume':
      return encounterReducer(state, action);
  }
}

export { canOverwrite, canRestore, runProgress } from './runChecks';
