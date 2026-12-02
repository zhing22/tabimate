// The day panel (v3 Step 8): a date's day source, a planned draft or a new
// one; its 7 prompts, each opening in the prompt panel to pick its CR; the
// draft flag ("untick to confirm"); Save, and Compile through the real compiler.
// Built (dayView), then wired (wireDay) over one state.
import { PROMPTS_PER_DAY } from '@/config/game';
import { maxCRFor } from '@/config/themes';
import { api } from './api';
import { el, field, run } from './el';
import { setSlot, type DayJson, type PromptJson } from './model';
import type { EncounterItem } from '@/core/types';

export interface DayPanelDeps {
  prompts(): ReadonlyMap<string, PromptJson>;
  /** A day was loaded (the Encounters panel redraws). */
  loaded(): void;
  /** Opens a slot's prompt in the prompt panel, with that slot as its day context. */
  openSlot(slot: number): void;
}

type DayPrompt = DayJson['prompts'][number];
interface DayState {
  day: DayJson | null;
}
type DayView = ReturnType<typeof dayView>;

function dayView() {
  const v = {
    date: el('input', { type: 'date' }),
    draft: el('input', { type: 'checkbox' }),
    slots: el('ol', { class: 'slots' }),
    out: el('pre', { class: 'output' }),
    load: el('button', { type: 'button' }, 'Load'),
    save: el('button', { type: 'button' }, 'Save day'),
    compile: el('button', { type: 'button' }, 'Compile this day'),
  };
  const nodes = [
    el('h2', {}, 'Day'),
    el(
      'div',
      { class: 'row' },
      field('Date', v.date),
      v.load,
      field('Draft (untick to confirm)', v.draft),
    ),
    v.slots,
    el('div', { class: 'row' }, v.save, v.compile),
    v.out,
  ];
  return { ...v, nodes };
}

function promptPicker(prompts: ReadonlyMap<string, PromptJson>, value: string) {
  const options = [...prompts.values()].map((p) =>
    el('option', { value: p.id }, `${p.id} (${p.category}, ${p.difficulty})`),
  );
  const pick = el('select', {}, el('option', { value: '' }, '(choose)'), ...options);
  pick.value = value;
  return pick;
}

/** The 7 slots: a prompt picker, "Edit / pick CR" and the CRs chosen. */
function drawSlots(v: DayView, s: DayState, deps: DayPanelDeps) {
  v.draft.checked = s.day?.draft ?? false;
  const row = (i: number) => {
    const entry = s.day?.prompts[i];
    const pick = promptPicker(deps.prompts(), entry?.promptId ?? '');
    pick.addEventListener('change', () => {
      if (!s.day) return;
      s.day = setSlot(s.day, i, pick.value);
      drawSlots(v, s, deps);
      deps.openSlot(i);
    });
    const open = el('button', { type: 'button', disabled: !entry?.promptId }, 'Edit / pick CR');
    open.addEventListener('click', () => deps.openSlot(i));
    return el(
      'li',
      {},
      pick,
      ' ',
      open,
      el('span', { class: 'cr' }, ` CR: ${entry?.cr.join(', ') || '—'}`),
    );
  };
  v.slots.replaceChildren(...Array.from({ length: PROMPTS_PER_DAY }, (_, i) => row(i)));
}

/** Load, the draft flag, Save and Compile. */
function wireDay(v: DayView, s: DayState, redraw: () => void, loaded: () => void) {
  const load = async () => {
    const { ok, body } = await api.day(v.date.value);
    s.day = ok ? body : { date: v.date.value, draft: true, prompts: [] };
    v.out.textContent = ok
      ? `Loaded ${v.date.value}${body.draft ? ' (a draft)' : ''}.`
      : 'No day source yet: a new one.';
    redraw();
    loaded();
  };
  const save = async () => {
    if (!s.day) return;
    const prompts = s.day.prompts.filter((p): p is DayPrompt => Boolean(p?.promptId));
    v.out.textContent = (await api.saveDay({ ...s.day, prompts })).body.message ?? '';
  };
  const compile = async () => {
    if (!s.day) return;
    v.out.textContent = 'Compiling…';
    const { body } = await api.compile(s.day.date);
    v.out.textContent = body.lines?.join('\n') ?? body.message ?? '';
  };
  v.load.addEventListener('click', run(load));
  v.save.addEventListener('click', run(save));
  v.compile.addEventListener('click', run(compile));
  v.draft.addEventListener('change', () => {
    if (s.day) s.day = { ...s.day, draft: v.draft.checked };
  });
}

export function dayPanel(root: HTMLElement, deps: DayPanelDeps) {
  const s: DayState = { day: null };
  const v = dayView();
  const redraw = () => drawSlots(v, s, deps);
  wireDay(v, s, redraw, () => deps.loaded());
  root.replaceChildren(...v.nodes);
  return {
    /** The open day's entry at a slot, or null. */
    slot: (i: number): DayPrompt | null => s.day?.prompts[i] ?? null,
    setSlot(i: number, next: DayPrompt) {
      if (!s.day) return;
      const prompts = [...s.day.prompts];
      prompts[i] = next;
      s.day = { ...s.day, prompts };
      redraw();
    },
    maxCr: () => (s.day ? maxCRFor(s.day.date) : 1),
    date: () => s.day?.date ?? null,
    encounters: () => s.day?.encounters ?? [],
    encountersDraft: () => s.day?.encountersDraft ?? false,
    setEncounters(items: readonly EncounterItem[], draft: boolean) {
      if (s.day) s.day = { ...s.day, encounters: items, encountersDraft: draft };
    },
  };
}
