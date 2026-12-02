// An encounter's choices: a 2x2 grid of big buttons, each with its key (1 to
// 4) for computers. Once answered the grid stays, disabled, marking the right
// choice and the player's wrong one.
import type { EncounterItem, EncounterResult } from '@/core/types';
import { h } from '../dom';

export interface ChoiceGrid {
  readonly el: HTMLElement;
  readonly first: HTMLButtonElement;
}

function markOf(i: number, item: EncounterItem, result: EncounterResult | undefined): string {
  if (!result) return '';
  if (i === item.answerIndex) return ' battle__choice--right';
  return i === result.choice ? ' battle__choice--wrong' : '';
}

export function choiceGrid(
  item: EncounterItem,
  labelledBy: string,
  pick: (index: number) => void,
  result?: EncounterResult,
): ChoiceGrid {
  const buttons = item.choices.map((text, i) => {
    const button = h(
      'button',
      { class: `button battle__choice${markOf(i, item, result)}`, type: 'button' },
      h('span', { class: 'battle__key', 'aria-hidden': 'true' }, String(i + 1)),
      h('span', {}, text),
    );
    if (result) button.disabled = true;
    else button.addEventListener('click', () => pick(i));
    return button;
  });
  const two = item.choices.length === 2 ? ' battle__choices--two' : '';
  const el = h(
    'div',
    { class: `battle__choices${two}`, role: 'group', 'aria-labelledby': labelledBy },
    ...buttons,
  );
  return { el, first: buttons[0]! };
}

/** Keys 1 to `count` pick a choice, unless the player is typing somewhere. */
export function listenForChoiceKeys(count: number, pick: (index: number) => void): () => void {
  const onKey = (event: KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target as HTMLElement | null;
    if (target?.closest('input, textarea, [contenteditable="true"]')) return;
    const n = Number(event.key);
    if (!Number.isInteger(n) || n < 1 || n > count) return;
    event.preventDefault();
    pick(n - 1);
  };
  document.addEventListener('keydown', onKey);
  return () => document.removeEventListener('keydown', onKey);
}
