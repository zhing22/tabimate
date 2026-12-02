import { describe, expect, it } from 'vitest';
import { ENCOUNTERS } from '@/config/encounters';
import { ROUND_TIME_MS } from '@/config/game';
import { encounterDay } from './encounterFixtures';
import { createBus, type GameEvents } from './events';
import { createGameController } from './gameController';
import { ANIMALS } from './matcher/testFixtures';
import { createFakeTime } from './testFakes';
import type { RunState } from './types';

// encounterDay: encounters after prompt 1 (answer A) and two after prompt 3 (B, then C).
function setup() {
  const time = createFakeTime();
  const bus = createBus<GameEvents>();
  const story: string[] = [];
  bus.on('encounterStarted', ({ index, item }) => story.push(`ask ${index} ${item.question}`));
  bus.on('encounterAnswered', ({ index, result }) =>
    story.push(`answered ${index} ${result.choice} ${result.correct ? 'right' : 'wrong'}`),
  );
  bus.on('roundStarted', ({ index }) => story.push(`prompt ${index + 1}`));
  let finished: GameEvents['runFinished'] | null = null;
  bus.on('runFinished', (totals) => (finished = totals));
  const game = createGameController({
    puzzle: encounterDay,
    animals: ANIMALS,
    bus,
    clock: time.clock,
    scheduler: time.scheduler,
    timing: { roundTimeMs: ROUND_TIME_MS, startGraceMs: 0 },
  });
  /** Answers the current prompt (Tiger, EN: 85 points) and moves on from its reveal. */
  const play = () => {
    game.submit('Tiger');
    game.next();
  };
  return { time, game, story, play, finished: () => finished };
}

describe('encounters in a run', () => {
  it('asks after prompts 1 and 3, and multiplies the day total by the right answers', () => {
    const t = setup();
    t.game.start();
    t.play();
    t.game.answerEncounter(0); // right
    t.game.next();
    t.play();
    t.play();
    t.game.answerEncounter(1); // right
    t.game.next();
    t.game.answerEncounter(0); // wrong: it was C
    expect(t.finished()).toBeNull();
    t.game.next();
    expect(t.story).toEqual([
      'prompt 1',
      'ask 0 Q after 1',
      'answered 0 0 right',
      'prompt 2',
      'prompt 3',
      'ask 1 Q after 3',
      'answered 1 1 right',
      'ask 2 Q after 3',
      'answered 2 0 wrong',
    ]);
    expect(t.finished()).toMatchObject({ base: 255, multiplier: 1.2, score: 306 });
  });

  it(`counts a question left for ${ENCOUNTERS.questionMs / 1000} s as wrong`, () => {
    const t = setup();
    t.game.start();
    t.play();
    t.time.advance(ENCOUNTERS.questionMs);
    expect(t.story.at(-1)).toBe('answered 0 null wrong');
    t.game.answerEncounter(0); // too late: the question is closed
    expect(t.game.getState().encounterResults).toHaveLength(1);
  });

  it('counts a choice tapped after the deadline as a timeout (a late background timer)', () => {
    const t = setup();
    t.game.start();
    t.play();
    t.time.skip(ENCOUNTERS.questionMs + 5_000);
    t.game.answerEncounter(0);
    expect(t.story.at(-1)).toBe('answered 0 null wrong');
  });

  it('gives a reload mid-question its full time again, once', () => {
    const first = setup();
    first.game.start();
    first.play();
    first.time.advance(8_000);
    const second = setup();
    second.time.advance(8_000);
    expect(second.game.restore(first.game.getState())).toBe(true);
    expect(second.story).toEqual(['ask 0 Q after 1']);
    second.time.advance(ENCOUNTERS.questionMs - 1);
    expect(second.game.getState().encounterResults).toHaveLength(0);
    // A second reload keeps the restarted deadline.
    const saved: RunState = second.game.getState();
    const third = setup();
    third.time.advance(8_000 + ENCOUNTERS.questionMs - 1);
    expect(third.game.restore(saved)).toBe(true);
    third.time.advance(1);
    expect(third.story.at(-1)).toBe('answered 0 null wrong');
  });

  it('shows the answer again after a reload, and Next goes on to the next prompt', () => {
    const first = setup();
    first.game.start();
    first.play();
    first.game.answerEncounter(3);
    const second = setup();
    expect(second.game.restore(first.game.getState())).toBe(true);
    expect(second.story).toEqual(['answered 0 3 wrong']);
    second.game.next();
    expect(second.story.at(-1)).toBe('prompt 2');
  });
});
