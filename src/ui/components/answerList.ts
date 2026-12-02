import { RESULTS_LIST } from '@/config/game';
import { h } from '../dom';
import { answerRow, type AnswerLine } from './answerRow';
import type { Component } from './component';
import { levelChips } from './levelChips';
import { virtualRows } from './virtualRows';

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

/** Builds one answer's row: its id (for aria-controls) and players' share. */
type RowOf = (answer: AnswerLine, suffix?: string) => HTMLLIElement;

/**
 * The scroll box of rows: all of them, or past RESULTS_LIST.virtualFrom only
 * those in view (virtualRows.ts). Arrow keys, Home and End move between rows,
 * scrolling a virtual list as needed.
 */
function rowsBox(rowOf: RowOf, virtual: boolean) {
  const list = h('ul', {
    class: virtual ? 'answer-list__rows answer-list__rows--virtual' : 'answer-list__rows',
  });
  const box = h('div', { class: 'answer-list__box' }, list);
  const rows = virtual
    ? virtualRows(box, list, {
        estimatePx: RESULTS_LIST.rowEstimatePx,
        overscan: RESULTS_LIST.overscan,
      })
    : null;
  let shown: readonly AnswerLine[] = [];
  const show = (items: readonly AnswerLine[]) => {
    shown = items;
    if (rows) rows.show(items.length, (i) => rowOf(items[i]!));
    else {
      list.replaceChildren(...items.map((answer) => rowOf(answer)));
      // What the arrow keys move by, as a virtual list's rows carry it.
      [...list.children].forEach((row, i) => ((row as HTMLElement).dataset['index'] = String(i)));
    }
    if (items.length === 0)
      list.append(h('li', { class: 'answer-list__empty' }, 'No answers match.'));
  };
  const rowAt = (i: number) =>
    rows ? rows.reveal(i) : (list.children[i] as HTMLElement | undefined);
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
  list.addEventListener('click', () => rows?.remeasure());
  return { box, show, refresh: () => (rows ? rows.redraw() : show(shown)) };
}

/**
 * Past RESULTS_LIST.searchFrom answers: a search box and level chips, which
 * filter together. Null for a short list.
 */
function answerFilters(answers: readonly AnswerLine[], question: string, onChange: () => void) {
  if (answers.length <= RESULTS_LIST.searchFrom) return null;
  const search = h('input', {
    type: 'search',
    class: 'answer-list__search',
    placeholder: `Search ${count(answers.length)} answers`,
    'aria-label': `Search the answers to ${question}`,
  });
  const chips = levelChips(
    answers.map((a) => a.level),
    `Show answers by level, ${question}`,
    onChange,
  );
  search.addEventListener('input', onChange);
  return {
    els: [search, chips.el],
    passes: (a: AnswerLine) => {
      const query = fold(search.value.trim());
      return chips.passes(a.level) && (!query || fold(a.name).includes(query));
    },
  };
}

/** The player's own answer above a long (virtual) list, so it is always in view. */
function pinnedRow(answers: readonly AnswerLine[], rowOf: RowOf) {
  const mine = answers.find((a) => a.picked);
  return mine
    ? h('ul', { class: 'answer-list__pinned', 'aria-label': 'Your answer' }, rowOf(mine, '-pinned'))
    : null;
}

/**
 * Every answer a prompt accepted, rarest first, in a small scroll box: how
 * many there are, a search box and level chips for long lists, and rows that
 * open to a description. Past RESULTS_LIST.virtualFrom answers only the rows in
 * view are rendered and the player's own is pinned above.
 */
export function answerList(answers: readonly AnswerLine[], options: AnswerListOptions): AnswerList {
  const ids = new Map(answers.map((a, i) => [a, `${options.question.toLowerCase()}-answer-${i}`]));
  const rowOf: RowOf = (answer, suffix = '') =>
    answerRow(answer, `${ids.get(answer)!}${suffix}`, options.share?.(answer.animalId) ?? null);
  const virtual = answers.length > RESULTS_LIST.virtualFrom;
  const rows = rowsBox(rowOf, virtual);
  const filters = answerFilters(answers, options.question, () =>
    rows.show(filters ? answers.filter(filters.passes) : answers),
  );
  rows.show(answers);
  const el = h(
    'section',
    { class: 'answer-list', role: 'region', 'aria-label': `All answers to ${options.question}` },
    h('p', { class: 'answer-list__summary' }, summaryText(answers)),
    virtual ? pinnedRow(answers, rowOf) : null,
    ...(filters?.els ?? []),
    rows.box,
  );
  return { el, refresh: rows.refresh, destroy: () => {} };
}
