// A prompt's answers in the day editor (v3 Step 8): most popular first, with
// a search, a level override per row (the prompt's own, or the day's) and a
// CR pick per species when a day is open.
import { searchRows, type PreviewRow } from './model';
import { el } from './el';

/** Rows drawn at a time; the search narrows a longer list. */
const SHOWN = 400;
const LEVEL_CODES = ['', 'LC', 'NT', 'VU', 'EN', 'CR'];

export interface AnswerTableOptions {
  /** Hand-set levels now (prompt's, with the day's over them). */
  readonly levels: Readonly<Record<string, number>>;
  /** The day's CR picks, or null without a day open. */
  readonly cr: readonly string[] | null;
  onLevel(id: string, level: number | null): void;
  onCr(id: string): void;
}

function levelSelect(row: PreviewRow, options: AnswerTableOptions) {
  const select = el(
    'select',
    { 'aria-label': `Level for ${row.display}` },
    el('option', { value: '' }, 'auto'),
    ...[1, 2, 3, 4].map((l) => el('option', { value: String(l) }, LEVEL_CODES[l])),
  );
  select.value = String(options.levels[row.id] ?? '');
  select.addEventListener('change', () =>
    options.onLevel(row.id, select.value ? Number(select.value) : null),
  );
  return select;
}

function rowOf(row: PreviewRow, rank: number, options: AnswerTableOptions) {
  const cr =
    options.cr && row.kind === 'species'
      ? el('input', {
          type: 'checkbox',
          'aria-label': `CR: ${row.display}`,
          checked: options.cr.includes(row.id),
        })
      : null;
  cr?.addEventListener('change', () => options.onCr(row.id));
  return el(
    'tr',
    { class: `level-${row.level}` },
    el('td', {}, String(rank + 1)),
    el('td', {}, row.display, row.kind === 'group' ? el('em', {}, ' (group)') : null),
    el('td', {}, LEVEL_CODES[row.level]),
    el('td', {}, levelSelect(row, options)),
    el('td', {}, cr),
  );
}

export function answerTable(rows: readonly PreviewRow[], options: AnswerTableOptions): HTMLElement {
  const search = el('input', { type: 'search', placeholder: `Search ${rows.length} answers` });
  const body = el('tbody');
  const more = el('p', { class: 'note' });
  const draw = () => {
    // The day's CR picks first, wherever they rank: they are what needs checking.
    const picked = rows.filter((r) => options.cr?.includes(r.id));
    const rest = rows.filter((r) => !picked.includes(r));
    const { shown, more: hidden } = searchRows(rest, search.value, SHOWN);
    body.replaceChildren(...[...picked, ...shown].map((r) => rowOf(r, rows.indexOf(r), options)));
    more.textContent = hidden > 0 ? `${hidden} more: search to narrow.` : '';
  };
  search.addEventListener('input', draw);
  draw();
  const head = el(
    'tr',
    {},
    ...['#', 'Answer', 'Level', 'Set level', options.cr ? 'CR' : ''].map((t) => el('th', {}, t)),
  );
  return el(
    'div',
    { class: 'answers' },
    search,
    el('table', {}, el('thead', {}, head), body),
    more,
  );
}
