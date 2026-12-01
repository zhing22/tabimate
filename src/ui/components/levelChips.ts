// Level filter chips for an answer list (v3 Step 7): one toggle per level the
// list has (LC, NT, VU, EN, CR). None pressed shows every level.
import { LEVELS, type AnswerLevel } from '@/config/levels';
import { h } from '../dom';

export interface LevelChips {
  readonly el: HTMLElement;
  /** Whether an answer at this level passes the chips. */
  readonly passes: (level: AnswerLevel) => boolean;
}

export function levelChips(
  levels: Iterable<AnswerLevel>,
  label: string,
  onChange: () => void,
): LevelChips {
  const pressed = new Set<AnswerLevel>();
  // Rarest first, like the list.
  const present = [...new Set(levels)].sort((a, b) => b - a);
  const chips = present.map((level) => {
    const chip = h(
      'button',
      {
        type: 'button',
        class: 'level-chip',
        'aria-pressed': 'false',
        style: `--answer-tint: var(${LEVELS[level].colour})`,
        title: LEVELS[level].name,
      },
      LEVELS[level].shortName,
    );
    chip.addEventListener('click', () => {
      if (pressed.has(level)) pressed.delete(level);
      else pressed.add(level);
      chip.setAttribute('aria-pressed', String(pressed.has(level)));
      onChange();
    });
    return chip;
  });
  return {
    el: h('div', { class: 'level-chips', role: 'group', 'aria-label': label }, ...chips),
    passes: (level) => pressed.size === 0 || pressed.has(level),
  };
}
