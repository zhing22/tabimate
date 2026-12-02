import { describe, expect, it } from 'vitest';
import {
  currentEncounterIndex,
  encounterDue,
  encounterFits,
  encounterProgress,
  sameEncounterResults,
} from './encounter';
import {
  atFirstEncounter,
  encounterDay,
  encounterResult,
  playPrompt,
  winOrLose,
} from './encounterFixtures';
import { canOverwrite, canRestore, createRunState, gameReducer } from './game';
import { runProgress } from './runChecks';
import type { EncounterResult, Puzzle, RunState } from './types';

const plainDay: Puzzle = { ...encounterDay, encounters: undefined } as unknown as Puzzle;
const open = (state: RunState, endsAt = 500) =>
  gameReducer(state, { type: 'encounterNext', endsAt, nextRoundEndsAt: 900 });

describe('the encounter phase', () => {
  it('follows the reveals of the prompts in encounterAfter, and no others', () => {
    const state = atFirstEncounter();
    expect(state).toMatchObject({ status: 'encounter', encounterAfter: [1, 3, 3] });
    expect(encounterDue(state)).toBe(true);
    expect(atFirstEncounter(plainDay).status).toBe('playing');
  });

  it('opens a question, records the answer, then starts the next prompt', () => {
    const asked = open(atFirstEncounter());
    expect(asked).toMatchObject({ encounterEndsAt: 500, roundEndsAt: null });
    expect(currentEncounterIndex(asked)).toBe(0);
    const answered = gameReducer(asked, { type: 'encounterAnswer', ...encounterResult(true) });
    expect(answered).toMatchObject({ encounterEndsAt: null, status: 'encounter' });
    expect(currentEncounterIndex(answered)).toBe(0); // its answer shows
    expect(open(answered)).toMatchObject({ status: 'playing', roundEndsAt: 900 });
  });

  it('runs two encounters after the same prompt, then finishes', () => {
    let state = open(winOrLose(atFirstEncounter(), true));
    state = playPrompt(playPrompt(state, 2), 3);
    expect(state.status).toBe('encounter');
    state = winOrLose(winOrLose(state, false), true);
    expect(currentEncounterIndex(state)).toBe(2);
    expect(open(state).status).toBe('finished');
  });

  it('ignores actions that do not fit', () => {
    const waiting = atFirstEncounter();
    const answer = { type: 'encounterAnswer', ...encounterResult(true) } as const;
    expect(gameReducer(waiting, answer)).toBe(waiting);
    const asked = open(waiting);
    expect(open(asked, 1)).toBe(asked);
    const idle = createRunState(encounterDay);
    expect(open(idle)).toBe(idle);
  });

  it('restarts an open timer on resume only once', () => {
    const asked = open(atFirstEncounter());
    const resumed = gameReducer(asked, { type: 'encounterResume', endsAt: 800 });
    expect(resumed).toMatchObject({ encounterEndsAt: 800, encounterRestarted: true });
    expect(gameReducer(resumed, { type: 'encounterResume', endsAt: 999 })).toBe(resumed);
    const answered = gameReducer(asked, { type: 'encounterAnswer', ...encounterResult(true) });
    expect(gameReducer(answered, { type: 'encounterResume', endsAt: 1 })).toBe(answered);
  });
});

describe('saved runs with encounters', () => {
  const asked = open(atFirstEncounter());
  const answered = gameReducer(asked, { type: 'encounterAnswer', ...encounterResult(false) });

  it('restores a run inside an encounter only on a day with the same encounters', () => {
    expect(canRestore(asked, encounterDay, 'daily')).toBe(true);
    expect(canRestore(answered, encounterDay, 'daily')).toBe(true);
    expect(canRestore(asked, { ...encounterDay, encounters: [] }, 'daily')).toBe(false);
  });

  it('checks the encounter fields fit the status', () => {
    const after = [1, 3, 3];
    expect(encounterFits(asked, after)).toBe(true);
    expect(encounterFits({ ...asked, status: 'playing' }, after)).toBe(false); // open question
    expect(encounterFits({ ...answered, status: 'playing' }, after)).toBe(true);
    expect(encounterFits({ ...atFirstEncounter(), status: 'playing' }, after)).toBe(false); // skipped
    expect(encounterFits({ ...answered, status: 'finished' }, after)).toBe(false); // 1 of 3
    expect(encounterFits({ ...answered, encounterEndsAt: 5 }, after)).toBe(false); // all due answered
    expect(encounterFits(asked, [2, 3, 3])).toBe(false);
  });

  it('moves forward through every step, and never lets a second tab change an answer', () => {
    const resumed = gameReducer(asked, { type: 'encounterResume', endsAt: 800 });
    const steps = [atFirstEncounter(), asked, resumed, answered, open(answered)];
    const progress = steps.map(runProgress);
    expect(progress).toEqual([...progress].sort((a, b) => a - b));
    expect(new Set(progress).size).toBe(steps.length);
    expect(encounterProgress(answered)).toBe(3);
    expect(canOverwrite(asked, resumed)).toBe(true);
    expect(canOverwrite(answered, asked)).toBe(false);
    const retried = { ...answered, encounterResults: [encounterResult(true)] };
    expect(canOverwrite(answered, retried)).toBe(false);
  });
});

describe('sameEncounterResults (may a saved run be replaced?)', () => {
  const saved = [encounterResult(true), encounterResult(false)];
  it('holds for the same answers, or the same ones carried further', () => {
    expect(sameEncounterResults(saved, [...saved])).toBe(true);
    expect(sameEncounterResults(saved, [...saved, encounterResult(true)])).toBe(true);
    expect(sameEncounterResults([], saved)).toBe(true);
  });

  it('fails when an answer is gone or any of its fields changed', () => {
    expect(sameEncounterResults(saved, saved.slice(0, 1))).toBe(false);
    const changed = (over: Partial<EncounterResult>) => [{ ...saved[0]!, ...over }, saved[1]!];
    expect(sameEncounterResults(saved, changed({ choice: 3 }))).toBe(false);
    expect(sameEncounterResults(saved, changed({ correct: false }))).toBe(false);
    expect(sameEncounterResults(saved, changed({ timeMs: 9 }))).toBe(false);
    expect(sameEncounterResults(saved, changed({ animalId: 'lion' }))).toBe(false);
  });
});
