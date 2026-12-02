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
import type { Delay, FrameLoop } from './frames';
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

/** Subscribes to the encounter events; returns how to stop. */
export function startEncounterFlow(deps: EncounterFlowDeps): () => void {
  const { host, bus, controller } = deps;
  const open = deps.openScreen ?? createScreenLoader();
  const shinyAt = themeFor(deps.puzzle.date)?.shinyEncounters ?? [];
  const show = (
    view: EncounterView,
    said: (m: Awaited<ReturnType<typeof loadEncounter>>) => string,
  ) =>
    open(loadEncounter, (m) => {
      const state = controller.getState();
      const wild = view.item.animalId === null ? null : (deps.animalOf(view.item.animalId) ?? null);
      host.show(
        m.encounterScreen,
        {
          view,
          wild,
          shiny: shinyAt.includes(view.index),
          party: partyOf(state, deps.animalOf),
          portraits: deps.portraits,
          now: deps.now,
          delay: deps.delay,
          frames: deps.frames,
          nextLabel: nextLabel(state),
        },
        { answer: (choice) => controller.answerEncounter(choice), next: () => controller.next() },
      );
      host.announce(said(m));
    });
  const stops = [
    bus.on('encounterStarted', (q) =>
      show({ kind: 'question', ...q }, (m) => {
        const title = m.encounterTitle({
          wild: q.item.animalId ? (deps.animalOf(q.item.animalId) ?? null) : null,
          view: { kind: 'question', ...q },
        });
        return `${title} ${q.item.question}`;
      }),
    ),
    bus.on('encounterAnswered', (a) =>
      show({ kind: 'answered', ...a }, (m) => {
        const wild = a.item.animalId ? (deps.animalOf(a.item.animalId)?.display ?? null) : null;
        return `${m.verdict(a.result, a.item, wild)} ${a.item.explanation}`;
      }),
    ),
  ];
  return () => {
    for (const stop of stops) stop();
  };
}
