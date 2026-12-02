// The Encounters panel (v3 Step 9): the open day's wild encounters to review,
// edit or draft again. "Draft all" and each "Regenerate" ask the dev server
// (the real compiler and scripts/encounters/), which saves nothing; the
// edits go into the day, and Save day writes them. Untick "Draft" once
// reviewed: the compiler refuses the day until then.
import { ENCOUNTERS } from '@/config/encounters';
import type { EncounterItem } from '@/core/types';
import { wordCount } from '@/data/validateEncounters';
import { api } from './api';
import { el, field, run } from './el';

export interface EncounterPanelDeps {
  readonly date: () => string | null;
  readonly items: () => readonly EncounterItem[];
  readonly draft: () => boolean;
  readonly set: (items: readonly EncounterItem[], draft: boolean) => void;
}

const input = (value: string, onInput: (v: string) => void, wide = true) => {
  const box = el('input', { type: 'text', class: wide ? 'wide' : undefined });
  box.value = value;
  box.addEventListener('input', () => onInput(box.value));
  return box;
};

function choiceRow(
  item: EncounterItem,
  i: number,
  slot: number,
  edit: (c: Partial<EncounterItem>) => void,
) {
  const radio = el('input', {
    type: 'radio',
    name: `answer-${slot}`,
    checked: i === item.answerIndex,
  });
  radio.addEventListener('change', () => edit({ answerIndex: i }));
  const text = input(item.choices[i] ?? '', (v) =>
    edit({ choices: item.choices.map((c, j) => (j === i ? v : c)) }),
  );
  return el('div', { class: 'row' }, radio, text);
}

function itemView(item: EncounterItem, slot: number, deps: EncounterPanelDeps, redo: () => void) {
  const edit = (change: Partial<EncounterItem>) =>
    deps.set(
      deps.items().map((e, i) => (i === slot ? { ...e, ...change } : e)),
      deps.draft(),
    );
  const words = el(
    'small',
    {},
    `${wordCount(item.explanation)} / ${ENCOUNTERS.explanationWords} words`,
  );
  const regenerate = el('button', { type: 'button' }, 'Regenerate');
  regenerate.addEventListener('click', redo);
  return el(
    'fieldset',
    {},
    el('legend', {}, `After prompt ${item.afterPrompt}`),
    field(
      'Wild animal (an EN answer of that prompt)',
      input(item.animalId ?? '', (v) => edit({ animalId: v }), false),
    ),
    field(
      'Question',
      input(item.question, (v) => edit({ question: v })),
    ),
    ...Array.from({ length: ENCOUNTERS.choices }, (_, i) => choiceRow(item, i, slot, edit)),
    field(
      'Explanation',
      input(item.explanation, (v) => edit({ explanation: v })),
    ),
    el('div', { class: 'row' }, words, regenerate),
  );
}

interface PanelState {
  readonly deps: EncounterPanelDeps;
  readonly list: HTMLElement;
  readonly out: HTMLElement;
  readonly reviewed: HTMLInputElement;
  /** Each draft asks for a new one, so Regenerate never gives the same again. */
  attempt: number;
}

/** Drafts the day's encounters (or one slot again) on the dev server; saves nothing. */
async function askDraft(s: PanelState, slot?: number) {
  const date = s.deps.date();
  if (!date) return;
  s.out.textContent = 'Drafting…';
  s.attempt += 1;
  const { attempt } = s;
  const body = slot === undefined ? { attempt } : { slot, current: s.deps.items(), attempt };
  const reply = await api.draftEncounters(date, body);
  s.out.textContent =
    reply.body.problems?.join('\n') || reply.body.message || 'Drafted: review, then Save day.';
  if (reply.ok && reply.body.items) {
    s.deps.set(reply.body.items, true);
    draw(s);
  }
}

/** Typing edits the day without drawing again, so the box keeps its focus. */
function draw(s: PanelState) {
  s.reviewed.checked = s.deps.items().length > 0 && !s.deps.draft();
  const redo = (i: number) => run(() => askDraft(s, i));
  s.list.replaceChildren(...s.deps.items().map((item, i) => itemView(item, i, s.deps, redo(i))));
}

export function encounterPanel(root: HTMLElement, deps: EncounterPanelDeps) {
  const s: PanelState = {
    deps,
    list: el('div'),
    out: el('pre', { class: 'output' }),
    reviewed: el('input', { type: 'checkbox' }),
    attempt: 0,
  };
  s.reviewed.addEventListener('change', () => deps.set(deps.items(), !s.reviewed.checked));
  const all = el('button', { type: 'button' }, 'Draft all');
  all.addEventListener(
    'click',
    run(() => askDraft(s)),
  );
  const reviewedField = field('Reviewed (ticks off "encountersDraft")', s.reviewed);
  root.replaceChildren(
    el('h2', {}, 'Encounters'),
    el('div', { class: 'row' }, all, reviewedField),
    s.list,
    s.out,
  );
  return { draw: () => draw(s) };
}
