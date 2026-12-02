import type { LevelId } from '@/config/levels';
import type { Prompt } from '@/core/types';
import { focus } from '../dom';
import type { Unmount } from '../host';
import { currentLayout } from '../layout/shell';
import {
  feedback,
  refresh,
  showNote,
  wireInput,
  type Round,
  type RoundActions,
  type RoundFeedback,
} from './roundInput';
import {
  buildRound,
  DESCRIBED_BY,
  DESCRIBED_BY_WITH_TIP,
  TAP_TO_ANSWER,
  TYPE_AN_ANIMAL,
  type RoundSetup,
} from './roundView';

export type { RoundActions } from './roundInput';
export type { RoundSetup } from './roundView';

export interface RoundProps {
  readonly index: number;
  readonly total: number;
  readonly prompt: Prompt;
  readonly endsAt: number;
  /** The levels of the prompts answered so far, in order (the top bar's footprints). */
  readonly levels: readonly LevelId[];
  /** A one-time tip to show under the question (config/tips.ts), shown once ever. */
  readonly tip?: string | undefined;
}

/**
 * The prompt screen. Unlike the other screens it stays mounted for the whole
 * run and is told about each new round.
 *
 * Focus differs by layout. Landscape and desktop: the box takes focus each
 * round and keeps it through the reveal (Enter moves on). Portrait (a phone
 * upright): the box is never focused for the player; it says "Tap to answer".
 * The keyboard only moves the card (ui/viewport.ts, no state of its own here).
 * Go never takes focus from the box, and a wrong guess or "Did you mean" keeps
 * it; only a scored answer or time-up blurs it, so the keyboard closes and the
 * stage shows the reveal. Either way the
 * countdown starts when the box first takes focus (or after the start grace).
 */
export interface RoundScreen extends RoundFeedback {
  setRound(props: RoundProps): void;
  /** The countdown started (the box took focus): its new deadline. */
  timerStarted(endsAt: number): void;
  /** While a reveal shows: input read-only, timer held; in portrait the box lets go of focus. */
  lock(): void;
  /** The guess matched nothing: say so, keep the text and focus for another try. */
  reject(): void;
  /** The guess was close: put the right name in the box, ready to send or retype. */
  suggest(name: string): void;
  /**
   * A rejected guess turned out to name an animal (found after the fact): say
   * so instead, if the rejection for that very guess still shows. True if it did.
   */
  explain(guess: string, text: string): boolean;
  unmount: Unmount;
}

/** A one-time tip under the question, read out with the box while it shows. */
function showTip({ view }: Round, text: string | undefined) {
  view.tip.textContent = text ?? '';
  view.tip.hidden = !text;
  view.input.setAttribute('aria-describedby', text ? DESCRIBED_BY_WITH_TIP : DESCRIBED_BY);
}

function setRound(round: Round, props: RoundProps) {
  const { view } = round;
  view.step.textContent = `Prompt ${props.index + 1} of ${props.total}`;
  view.bar.set(props.levels, props.index);
  view.question.textContent = props.prompt.text;
  showTip(round, props.tip);
  view.ring.setEndsAt(props.endsAt);
  round.locked = false;
  view.input.readOnly = false;
  view.input.value = '';
  showNote(round, null);
  refresh(round);
  view.input.placeholder = round.portrait() ? TAP_TO_ANSWER : TYPE_AN_ANIMAL;
  if (round.portrait()) return;
  focus(view.input);
  // Still focused from the last round (no focus event): ready all the same.
  if (view.input.ownerDocument.activeElement === view.input) round.actions.begin();
}

export function mountRound(
  root: HTMLElement,
  first: RoundProps,
  setup: RoundSetup,
  actions: RoundActions,
): RoundScreen {
  const view = buildRound(first.endsAt, setup);
  const portrait = () => currentLayout(root.ownerDocument) === 'portrait';
  const round: Round = { view, actions, portrait, locked: false };
  wireInput(round);
  root.append(view.card);
  setRound(round, first);
  return {
    setRound: (props) => setRound(round, props),
    timerStarted: (endsAt) => view.ring.setEndsAt(endsAt),
    lock() {
      round.locked = true;
      view.input.readOnly = true; // readOnly, not disabled: disabling would drop focus (landscape keeps it)
      view.ring.freeze();
      refresh(round);
      if (portrait()) view.input.blur(); // the keyboard closes; the stage comes back for the reveal
    },
    ...feedback(round),
    unmount() {
      view.ring.destroy();
    },
  };
}
