import { RESULTS_LIST } from '@/config/game';
import { h } from '../dom';
import { answerRow, type AnswerLine } from './answerRow';
import type { Component } from './component';
import { levelChips } from './levelChips';
import { virtualRows, type VirtualRows } from './virtualRows';

export interface AnswerListOptions {
  /** The question it answers, e.g. "Q3": names the region and search box, and prefixes ids. */
  readonly question: string;
  /** How many players picked an answer, as a percentage; null hides it. Read as rows render. */
  readonly share?: (animalId: string) => number | null;
}

/**
 * Opens at the top, highest level first: the player's own row is highlighted
 * where it falls, never scrolled to (the rare answers are the news).
 */
export interface AnswerList extends Component {
  /** Draws the rows again, e.g. once player shares arrive. */
  readonly refresh: () => void;
}

/** Lowercase without accents, so "kakapo" finds "Kākāpō". */
const fold = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const count = (n: number) => n.toLocaleString('en-US');

/** "You found 1 of 2,143", or "142 possible answers" after a miss. */
const summaryText = (answers: readonly AnswerLine[]) =>
  answers.some((a) => a.picked)
    ? `You found 1 of ${count(answers.length)}`
    : `${count(answers.length)} possible ${answers.length === 1 ? 'answer' : 'answers'}`;

const KEY_MOVES: Readonly<Record<string, (at: number, last: number) => number>> = {
  ArrowDown: (at, last) => Math.min(at + 1, last),
  ArrowUp: (at) => Math.max(at - 1, 0),
  Home: () => 0,
  End: (_, last) => last,
};

/**
 * Every answer a prompt accepted, rarest first, in a small scroll box: how
 * many there are, a search box and level chips for long lists, and rows that
 * open to a description. Past RESULTS_LIST.virtualFrom answers only the rows in
 * view are rendered (virtualRows.ts) and the player's own is pinned above.
 * Arrow keys, Home and End move between rows, scrolling a virtual list as needed.
 */
export function answerList(answers: readonly AnswerLine[], options: AnswerListOptions): AnswerList {
  const big = answers.length > RESULTS_LIST.virtualFrom;
  const list = h('ul', {
    class: big ? 'answer-list__rows answer-list__rows--virtual' : 'answer-list__rows',
  });
  const box = h('div', { class: 'answer-list__box' }, list);
  const ids = new Map(answers.map((a, i) => [a, `${options.question.toLowerCase()}-answer-${i}`]));
  const rowOf = (answer: AnswerLine) =>
    answerRow(answer, ids.get(answer)!, options.share?.(answer.animalId) ?? null);
  const virtual: VirtualRows | null = big
    ? virtualRows(box, list, {
        estimatePx: RESULTS_LIST.rowEstimatePx,
        overscan: RESULTS_LIST.overscan,
      })
    : null;
  let shown: readonly AnswerLine[] = answers;

  const show = (items: readonly AnswerLine[]) => {
    shown = items;
    if (virtual) virtual.show(items.length, (i) => rowOf(items[i]!));
    else {
      list.replaceChildren(
        ...items.map((answer, i) => {
          const row = rowOf(answer);
          row.dataset['index'] = String(i); // what the arrow keys move by
          return row;
        }),
      );
    }
    if (items.length === 0) {
      list.append(h('li', { class: 'answer-list__empty' }, 'No answers match.'));
    }
  };
  const rowAt = (i: number) =>
    virtual ? virtual.reveal(i) : (list.children[i] as HTMLElement | undefined);

  list.addEventListener('keydown', (event) => {
    const move = KEY_MOVES[event.key];
    const from = (event.target as HTMLElement).closest<HTMLElement>('[data-index]');
    if (!move || !from) return;
    event.preventDefault();
    rowAt(move(Number(from.dataset['index']), shown.length - 1))
      ?.querySelector('button')
      ?.focus();
  });
  // An opened row is taller: a virtual list places the rows below it again.
  list.addEventListener('click', () => virtual?.remeasure());

  const long = answers.length > RESULTS_LIST.searchFrom;
  const search = long
    ? h('input', {
        type: 'search',
        class: 'answer-list__search',
        placeholder: `Search ${count(answers.length)} answers`,
        'aria-label': `Search the answers to ${options.question}`,
      })
    : null;
  const apply = () => {
    const query = fold(search?.value.trim() ?? '');
    show(answers.filter((a) => chips.passes(a.level) && (!query || fold(a.name).includes(query))));
  };
  const chips = levelChips(
    answers.map((a) => a.level),
    `Show answers by level, ${options.question}`,
    apply,
  );
  search?.addEventListener('input', apply);

  const mine = virtual ? answers.find((a) => a.picked) : undefined;
  const pinned = mine
    ? h(
        'ul',
        { class: 'answer-list__pinned', 'aria-label': 'Your answer' },
        answerRow(mine, `${ids.get(mine)!}-pinned`, options.share?.(mine.animalId) ?? null),
      )
    : null;

  show(answers);
  const el = h(
    'section',
    { class: 'answer-list', role: 'region', 'aria-label': `All answers to ${options.question}` },
    h('p', { class: 'answer-list__summary' }, summaryText(answers)),
    pinned,
    search,
    long ? chips.el : null,
    box,
  );
  return {
    el,
    refresh: () => (virtual ? virtual.redraw() : show(shown)),
    destroy: () => {},
  };
}
