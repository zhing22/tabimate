// The encounters' part of the UI (v3 Step 9): shows each step as the game
// announces it and sends the player's choices back to the controller. The
// screen loads on first use (screenLoader.ts).
import { isShiny } from '@/config/levels';
import { themeFor } from '@/config/themes';
import type { GameBus } from '@/core/events';
import type { GameController } from '@/core/gameController';
import type { Portraits } from '@/core/portrait';
import type { Animal, AnimalId, Puzzle, RunState } from '@/core/types';
import type { PartyMember } from './components/battleField';
import type { AppDeps } from './appTypes';
import { browserDelay, type Delay, type FrameLoop } from './frames';
import type { ScreenHost } from './host';
import { createScreenLoader, type OpenScreen } from './screenLoader';
import type { EncounterView } from './screens/encounter';

const loadEncounter = () => import('./screens/encounter');

export interface EncounterFlowDeps {
  readonly host: ScreenHost;
  readonly bus: GameBus;
  readonly puzzle: Puzzle;
  readonly controller: Pick<GameController, 'answerEncounter' | 'next' | 'getState'>;
  readonly animalOf: (id: AnimalId) => Animal | undefined;
  readonly now: () => number;
  readonly delay: Delay;
  readonly portraits?: Portraits | undefined;
  readonly frames?: FrameLoop | undefined;
  readonly openScreen?: OpenScreen | undefined;
}

/** Everyone found so far, in order: they stand behind the traveller. */
const partyOf = (state: RunState, animalOf: EncounterFlowDeps['animalOf']): PartyMember[] =>
  state.results.flatMap(({ match }) => {
    const animal = match.animalId === null ? undefined : animalOf(match.animalId);
    return animal ? [{ animal, shiny: isShiny(match.level) }] : [];
  });

/** Where Continue goes from the encounter just answered. */
export function nextLabel(state: RunState): string {
  const answered = state.encounterResults.length;
  if (state.encounterAfter[answered] === state.results.length) return 'Next encounter';
  return state.results.length < state.promptCount ? 'Next prompt' : 'See results';
}

type EncounterModule = Awaited<ReturnType<typeof loadEncounter>>;

const wildOf = (deps: EncounterFlowDeps, id: AnimalId | null): Animal | null =>
  id === null ? null : (deps.animalOf(id) ?? null);

/** The screen's props for a step, from the run as it stands. */
function propsFor(deps: EncounterFlowDeps, view: EncounterView, shinyAt: readonly number[]) {
  const state = deps.controller.getState();
  return {
    view,
    wild: wildOf(deps, view.item.animalId),
    shiny: shinyAt.includes(view.index),
    party: partyOf(state, deps.animalOf),
    portraits: deps.portraits,
    now: deps.now,
    delay: deps.delay,
    frames: deps.frames,
    nextLabel: nextLabel(state),
  };
}

/** What a screen reader hears for a step. */
function spoken(m: EncounterModule, view: EncounterView, wild: Animal | null): string {
  if (view.kind === 'question') return `${m.encounterTitle({ wild, view })} ${view.item.question}`;
  const verdict = m.verdict(view.result, view.item, wild?.display ?? null);
  return `${verdict} ${view.item.explanation}`;
}

/**
 * Subscribes to the encounter events; returns how to stop. On a day with
 * encounters the screen starts loading as the run starts, so the first
 * question's 10 seconds never wait on the network.
 */
export function startEncounterFlow(deps: EncounterFlowDeps): () => void {
  const { host, bus, controller } = deps;
  const open = deps.openScreen ?? createScreenLoader();
  const shinyAt = themeFor(deps.puzzle.date)?.shinyEncounters ?? [];
  const actions = {
    answer: (choice: number) => controller.answerEncounter(choice),
    next: () => controller.next(),
  };
  const show = (view: EncounterView) =>
    open(loadEncounter, (m) => {
      const props = propsFor(deps, view, shinyAt);
      host.show(m.encounterScreen, props, actions);
      host.announce(spoken(m, view, props.wild));
    });
  // A failed preload is tried again when the screen is needed (screenLoader.ts).
  const preload = () => {
    if (deps.puzzle.encounters?.length) void loadEncounter().catch(() => {});
  };
  const stops = [
    bus.on('runStarted', preload),
    bus.on('runRestored', preload),
    bus.on('encounterStarted', (q) => show({ kind: 'question', ...q })),
    bus.on('encounterAnswered', (a) => show({ kind: 'answered', ...a })),
  ];
  return () => {
    for (const stop of stops) stop();
  };
}

/** The encounter flow for the app, from its deps. */
export const startAppEncounters = (app: AppDeps, openScreen: OpenScreen): (() => void) =>
  startEncounterFlow({
    ...app,
    animalOf: (id) => app.animals.get(id),
    now: () => app.clock.now().getTime(),
    delay: app.delay ?? browserDelay,
    portraits: app.portraits ?? app.journalPortraits,
    openScreen,
  });
