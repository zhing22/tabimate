// The wild encounter (v3 Step 9), one card per step: "A wild <Name>
// appeared!", the field (party and wild animal), the question with a ring and a
// 2x2 grid of big choices (keys 1 to 4 on computers); then Befriended! with a
// cheer and a hop, or it flees and the right answer and explanation show for
// at least ENCOUNTERS.fleeMs before Continue.
import { ENCOUNTERS } from '@/config/encounters';
import type { EncounterItem, EncounterResult } from '@/core/types';
import { battleField, type BattleFieldProps } from '../components/battleField';
import { card } from '../components/card';
import { timerRing } from '../components/timerRing';
import { focus, h } from '../dom';
import type { Delay, FrameLoop } from '../frames';
import type { Screen } from '../host';
import { choiceGrid, listenForChoiceKeys } from './encounterChoices';

interface Step {
  readonly index: number;
  readonly total: number;
  readonly item: EncounterItem;
}

export type EncounterView =
  | (Step & { readonly kind: 'question'; readonly endsAt: number })
  | (Step & { readonly kind: 'answered'; readonly result: EncounterResult });

export interface EncounterProps extends BattleFieldProps {
  readonly view: EncounterView;
  readonly now: () => number;
  readonly delay: Delay;
  readonly frames?: FrameLoop | undefined;
  /** "Next prompt", "See results" or "Next encounter": where Continue goes. */
  readonly nextLabel: string;
}

export interface EncounterActions {
  answer(choice: number): void;
  next(): void;
}

/** The heading: who appeared (or, on an older day, the quiz question's number). */
export const encounterTitle = (props: Pick<EncounterProps, 'wild' | 'view'>): string =>
  props.wild
    ? `A wild ${props.wild.display} appeared!`
    : `Bonus question ${props.view.index + 1} of ${props.view.total}`;

/** What the player hears and sees after answering. */
export function verdict(result: EncounterResult, item: EncounterItem, wild: string | null) {
  const answer = item.choices[item.answerIndex] ?? '';
  if (result.correct) return wild ? 'Befriended!' : 'Right!';
  const fled = wild ? `The ${wild} fled. ` : '';
  return result.choice === null ? `${fled}Time's up: ${answer}.` : `${fled}It was ${answer}.`;
}

function question(
  view: Extract<EncounterView, { kind: 'question' }>,
  props: EncounterProps,
  actions: EncounterActions,
) {
  const ring = timerRing({
    endsAt: view.endsAt,
    totalMs: ENCOUNTERS.questionMs,
    now: props.now,
    warnAtMs: ENCOUNTERS.warnMs,
    ...(props.frames ? { frames: props.frames } : {}),
  });
  const grid = choiceGrid(view.item, 'encounter-question', (i) => actions.answer(i));
  const stopKeys = listenForChoiceKeys(view.item.choices.length, (i) => actions.answer(i));
  return {
    tools: ring.el,
    body: [h('p', { class: 'battle__question', id: 'encounter-question' }, view.item.question)],
    footer: [grid.el],
    first: grid.first,
    destroy: () => {
      ring.destroy();
      stopKeys();
    },
  };
}

function answered(
  view: Extract<EncounterView, { kind: 'answered' }>,
  props: EncounterProps,
  actions: EncounterActions,
) {
  const { item, result } = view;
  const next = h('button', { class: 'button button--primary', type: 'button' }, props.nextLabel);
  next.addEventListener('click', () => actions.next());
  // A loss keeps the answer up a moment before the player can move on.
  next.disabled = !result.correct;
  const cancel = result.correct
    ? () => {}
    : props.delay(() => {
        next.disabled = false;
        focus(next);
      }, ENCOUNTERS.fleeMs);
  const grid = choiceGrid(item, 'encounter-question', () => {}, result);
  return {
    tools: null,
    body: [
      h('p', { class: 'battle__question', id: 'encounter-question' }, item.question),
      grid.el,
      h(
        'p',
        {
          class: result.correct ? 'battle__verdict battle__verdict--won' : 'battle__verdict',
          role: 'status',
        },
        verdict(result, item, props.wild?.display ?? null),
      ),
      h('p', { class: 'battle__explanation' }, item.explanation),
    ],
    footer: [next],
    first: next,
    destroy: cancel,
  };
}

export const encounterScreen: Screen<EncounterProps, EncounterActions> = (root, props, actions) => {
  const { view } = props;
  const step =
    view.kind === 'question' ? question(view, props, actions) : answered(view, props, actions);
  const outcome =
    view.kind === 'answered' ? (view.result.correct ? ' battle--won' : ' battle--fled') : '';
  const shown = card({
    className: `battle${outcome}`,
    title: h(
      'h1',
      { class: 'title title--sm battle__title', id: 'encounter-title' },
      encounterTitle(props),
    ),
    ...(props.wild ? { meta: `Encounter ${view.index + 1} of ${view.total}` } : {}),
    ...(step.tools ? { tools: [step.tools] } : {}),
    body: [battleField(props), ...step.body],
    footer: step.footer,
  });
  root.append(shown.el);
  focus(step.first);
  // On a short card the explanation can start below the fold: bring it into view.
  // (A frame later: the card is laid out by then.)
  const explanation = shown.body.querySelector('.battle__explanation');
  if (explanation && typeof requestAnimationFrame === 'function') {
    requestAnimationFrame(() => explanation.scrollIntoView?.({ block: 'nearest' }));
  }
  return () => step.destroy();
};
