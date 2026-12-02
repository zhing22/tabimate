// Level filter chips for an answer list (v3 Step 7): "All", then one chip per
// level the list has, rarest first (CR, EN, VU, NT, LC). One is chosen at a
// time, like radio buttons: All shows every answer, a level only its own.
// Arrow keys, Home and End move the choice (one tab stop for the group).
import { LEVELS, type AnswerLevel } from '@/config/levels';
import { h } from '../dom';
import { nextTabIndex } from './tabKeys';

export interface LevelChips {
  readonly el: HTMLElement;
  /** Whether an answer at this level passes the chips. */
  readonly passes: (level: AnswerLevel) => boolean;
}

/** null is "All". */
type Choice = AnswerLevel | null;

function chipFor(choice: Choice): HTMLButtonElement {
  const level = choice === null ? null : LEVELS[choice];
  return h(
    'button',
    {
      type: 'button',
      class: level ? 'level-chip' : 'level-chip level-chip--all',
      role: 'radio',
      ...(level ? { style: `--answer-tint: var(${level.colour})`, title: level.name } : {}),
    },
    level ? level.shortName : 'All',
  );
}

export function levelChips(
  levels: Iterable<AnswerLevel>,
  label: string,
  onChange: () => void,
): LevelChips {
  const choices: Choice[] = [null, ...[...new Set(levels)].sort((a, b) => b - a)];
  const chips = choices.map(chipFor);
  let chosen = 0;
  const select = (index: number, moveFocus = false) => {
    chosen = index;
    chips.forEach((chip, i) => {
      chip.setAttribute('aria-checked', String(i === index));
      chip.tabIndex = i === index ? 0 : -1;
    });
    if (moveFocus) chips[index]!.focus();
    onChange();
  };
  chips.forEach((chip, i) => {
    chip.setAttribute('aria-checked', String(i === 0));
    chip.tabIndex = i === 0 ? 0 : -1;
    chip.addEventListener('click', () => select(i));
    chip.addEventListener('keydown', (event) => {
      const next = nextTabIndex(event.key, i, chips.length);
      if (next === null) return;
      event.preventDefault();
      select(next, true);
    });
  });
  return {
    el: h('div', { class: 'level-chips', role: 'radiogroup', 'aria-label': label }, ...chips),
    passes: (level) => choices[chosen] === null || choices[chosen] === level,
  };
}
