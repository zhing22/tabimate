// The day editor (dev/days.html, v3 Step 8): the prompt bank on the left with
// a search, a day's plan above it, the prompt being edited on the right.
import { api } from './api';
import { dayPanel } from './dayPanel';
import { el } from './el';
import { encounterPanel } from './encounterPanel';
import type { PromptJson } from './model';
import { promptPanel } from './promptPanel';

const $ = (selector: string) => document.querySelector<HTMLElement>(selector)!;
const prompts = new Map<string, PromptJson>();
let openSlot: number | null = null;

const day = dayPanel($('#day'), {
  prompts: () => prompts,
  loaded: () => encounters.draw(),
  openSlot(slot) {
    const id = day.slot(slot)?.promptId;
    const prompt = id ? prompts.get(id) : undefined;
    if (!prompt) return;
    openSlot = slot;
    panel.open(prompt);
  },
});

const encounters = encounterPanel($('#encounters'), {
  date: () => day.date(),
  items: () => day.encounters(),
  draft: () => day.encountersDraft(),
  set(items, draft) {
    day.setEncounters(items, draft);
  },
});

const panel = promptPanel($('#prompt'), {
  daySlot: () => (openSlot === null ? null : day.slot(openSlot)),
  maxCr: () => day.maxCr(),
  setDaySlot: (next) => openSlot !== null && day.setSlot(openSlot, next),
  saved(prompt) {
    prompts.set(prompt.id, prompt);
    drawList();
  },
});

const search = el('input', { type: 'search', placeholder: 'Search prompts' });
const list = el('ul', { class: 'bank' });
function drawList() {
  const q = search.value.toLowerCase();
  const shown = [...prompts.values()].filter((p) =>
    `${p.id} ${p.category} ${p.text}`.toLowerCase().includes(q),
  );
  list.replaceChildren(
    ...shown.map((p) => {
      const open = el('button', { type: 'button' }, p.text);
      open.addEventListener('click', () => {
        openSlot = null; // edited on its own, not for a day
        panel.open(p);
      });
      return el(
        'li',
        {},
        open,
        el('small', {}, ` ${p.category} · ${p.difficulty}${p.specific ? ' · specific' : ''}`),
      );
    }),
  );
}
search.addEventListener('input', drawList);

const fresh = el('button', { type: 'button' }, 'New prompt');
fresh.addEventListener('click', () => {
  openSlot = null;
  panel.open({
    id: 'new-prompt',
    text: 'Name an animal',
    category: 'class',
    difficulty: 'easy',
    rule: { op: 'equals', trait: 'class', value: 'mammal' },
  });
});

$('#bank').replaceChildren(
  el('h2', {}, 'Prompt bank'),
  el('div', { class: 'row' }, search, fresh),
  list,
);
void api.prompts().then(({ body }) => {
  for (const p of body) prompts.set(p.id, p);
  drawList();
});
