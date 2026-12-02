// The day panel (v3 Step 8): a date's day source, a planned draft or a new
// one; its 7 prompts, each opening in the prompt panel to pick its CR; the
// draft flag ("untick to confirm"); Save, and Compile through the real compiler.
import { PROMPTS_PER_DAY } from '@/config/game';
import { maxCRFor } from '@/config/themes';
import { api } from './api';
import { el, field, run } from './el';
import { setSlot, type DayJson, type PromptJson } from './model';

export interface DayPanelDeps {
  prompts(): ReadonlyMap<string, PromptJson>;
  /** Opens a slot's prompt in the prompt panel, with that slot as its day context. */
  openSlot(slot: number): void;
}

type DayPrompt = DayJson['prompts'][number];

function promptPicker(prompts: ReadonlyMap<string, PromptJson>, value: string) {
  const pick = el(
    'select',
    {},
    el('option', { value: '' }, '(choose)'),
    ...[...prompts.values()].map((p) =>
      el('option', { value: p.id }, `${p.id} (${p.category}, ${p.difficulty})`),
    ),
  );
  pick.value = value;
  return pick;
}

export function dayPanel(root: HTMLElement, deps: DayPanelDeps) {
  let day: DayJson | null = null;
  const date = el('input', { type: 'date' });
  const draft = el('input', { type: 'checkbox' });
  const slots = el('ol', { class: 'slots' });
  const out = el('pre', { class: 'output' });

  const slotRow = (i: number) => {
    const entry = day?.prompts[i];
    const pick = promptPicker(deps.prompts(), entry?.promptId ?? '');
    pick.addEventListener('change', () => {
      if (!day) return;
      day = setSlot(day, i, pick.value);
      draw();
      deps.openSlot(i);
    });
    const open = el('button', { type: 'button', disabled: !entry?.promptId }, 'Edit / pick CR');
    open.addEventListener('click', () => deps.openSlot(i));
    const cr = el('span', { class: 'cr' }, ` CR: ${entry?.cr.join(', ') || '—'}`);
    return el('li', {}, pick, ' ', open, cr);
  };
  const draw = () => {
    draft.checked = day?.draft ?? false;
    slots.replaceChildren(...Array.from({ length: PROMPTS_PER_DAY }, (_, i) => slotRow(i)));
  };

  const load = el('button', { type: 'button' }, 'Load');
  load.addEventListener(
    'click',
    run(async () => {
      const { ok, body } = await api.day(date.value);
      day = ok ? body : { date: date.value, draft: true, prompts: [] };
      out.textContent = ok
        ? `Loaded ${date.value}${body.draft ? ' (a draft)' : ''}.`
        : 'No day source yet: a new one.';
      draw();
    }),
  );
  draft.addEventListener('change', () => {
    if (day) day = { ...day, draft: draft.checked };
  });
  const save = el('button', { type: 'button' }, 'Save day');
  save.addEventListener(
    'click',
    run(async () => {
      if (!day) return;
      const prompts = day.prompts.filter((p): p is DayPrompt => Boolean(p?.promptId));
      const { body } = await api.saveDay({ ...day, prompts });
      out.textContent = body.message ?? '';
    }),
  );
  const compile = el('button', { type: 'button' }, 'Compile this day');
  compile.addEventListener(
    'click',
    run(async () => {
      if (!day) return;
      out.textContent = 'Compiling…';
      const { body } = await api.compile(day.date);
      out.textContent = body.lines?.join('\n') ?? body.message ?? '';
    }),
  );
  root.replaceChildren(
    el('h2', {}, 'Day'),
    el(
      'div',
      { class: 'row' },
      field('Date', date),
      load,
      field('Draft (untick to confirm)', draft),
    ),
    slots,
    el('div', { class: 'row' }, save, compile),
    out,
  );
  return {
    /** The open day's entry at a slot, or null. */
    slot: (i: number): DayPrompt | null => day?.prompts[i] ?? null,
    setSlot(i: number, next: DayPrompt) {
      if (!day) return;
      const prompts = [...day.prompts];
      prompts[i] = next;
      day = { ...day, prompts };
      draw();
    },
    maxCr: () => (day ? maxCRFor(day.date) : 1),
  };
}
