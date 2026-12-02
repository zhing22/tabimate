// @vitest-environment jsdom
// v3 Step 9: wild encounters, played through the app.
import { describe, expect, it, vi } from 'vitest';
import { ENCOUNTERS } from '@/config/encounters';
import { INSTANT_REVEAL } from '@/config/game';
import { emptyCollection } from '@/core/collection';
import { createBus, type GameEvents } from '@/core/events';
import { createGameController } from '@/core/gameController';
import { ANIMALS, PROMPT } from '@/core/matcher/testFixtures';
import { emptyStats } from '@/core/streak';
import { createFakeTime } from '@/core/testFakes';
import type { EncounterItem, Puzzle } from '@/core/types';
import { createApp } from './app';
import { createScreenHost } from './host';
import { manualTime, pressEnter, pressKey, type } from './testUi';

const encounter = (afterPrompt: number): EncounterItem => ({
  afterPrompt,
  animalId: 'tiger',
  question: `Where does it live? (${afterPrompt})`,
  choices: ['Asia', 'Africa', 'Europe', 'South America'],
  answerIndex: 0,
  explanation: 'Tigers live in Asia.',
});
const puzzle: Puzzle = {
  date: '2026-12-09',
  number: 40,
  prompts: ['p1', 'p2'].map((id, i) => ({ ...PROMPT, id, text: `Prompt ${i + 1}` })),
  encounters: [encounter(1), encounter(2)],
};

function setup() {
  document.body.innerHTML = '<main id="ui"></main>';
  const root = document.querySelector<HTMLElement>('#ui')!;
  const time = createFakeTime();
  const ui = manualTime(time.nowMs());
  const bus = createBus<GameEvents>();
  const deps = { puzzle, animals: ANIMALS, bus, clock: time.clock, scheduler: time.scheduler };
  const controller = createGameController(deps);
  const app = createApp({
    host: createScreenHost(root),
    bus,
    controller,
    puzzle,
    animals: ANIMALS,
    clock: time.clock,
    getStats: emptyStats,
    getCollection: emptyCollection,
    getStreakStatus: () => ({ streak: 0, savedByFreeze: false }),
    reload: () => {},
    share: () => Promise.resolve('copied'),
    revealTiming: INSTANT_REVEAL,
    frames: ui.frames,
    delay: ui.delay,
  });
  bus.on('runFinished', (totals) => app.showResults({ ...totals, stats: emptyStats() }));
  const $ = (selector: string) => root.querySelector<HTMLElement>(selector);
  const button = (text: string) =>
    [...root.querySelectorAll<HTMLButtonElement>('button')].find((b) => b.textContent === text)!;
  const answer = async (name: string) => {
    const input = $('#answer') as HTMLInputElement;
    type(input, name);
    pressEnter(input);
    button('Continue').click(); // the reveal's button: a wild animal waits
    await vi.dynamicImportSettled(); // the encounter screen loads on first use
  };
  app.showStart();
  return { root, ui, $, button, answer };
}

describe('wild encounters in the app', () => {
  it('asks after each prompt in its list, and multiplies the total by the encounters won', async () => {
    const t = setup();
    t.button('Play').click();
    await t.answer('Platypus'); // NT: 25 points
    expect(t.$('.battle__title')?.textContent).toBe('A wild Tiger appeared!');
    expect(t.$('.battle__plate')?.textContent).toBe('Tiger');
    expect(t.root.querySelectorAll('.battle__choice')).toHaveLength(ENCOUNTERS.choices);
    pressKey(document.body, '2'); // Africa: wrong
    await vi.dynamicImportSettled();
    expect(t.$('.battle__verdict')?.textContent).toBe('The Tiger fled. It was Asia.');
    expect(t.$('.battle__explanation')?.textContent).toBe('Tigers live in Asia.');
    const next = t.button('Next prompt');
    expect(next.disabled).toBe(true); // the answer stays up a moment
    t.ui.set(t.ui.now() + ENCOUNTERS.fleeMs);
    expect(next.disabled).toBe(false);
    next.click();
    await t.answer('Tiger'); // EN: 85 points
    t.root.querySelector<HTMLButtonElement>('.battle__choice')!.click(); // Asia: right
    await vi.dynamicImportSettled();
    expect(t.$('.battle__verdict')?.textContent).toBe('Befriended!');
    t.button('See results').click();
    await vi.dynamicImportSettled(); // the results load when the run ends
    expect(t.$('.results__number')?.textContent).toBe(String(Math.round(110 * 1.1)));
    expect(t.$('.results__multiplier')?.textContent).toBe('Base 110 ×1.1 = 121');
    expect(t.root.querySelectorAll('.review__encounter')).toHaveLength(2);
  });
});
