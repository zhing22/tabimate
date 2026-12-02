// The prompt panel (v3 Step 8): a prompt's fields (promptFields.ts), its rule
// (ruleBuilder.ts), a live answer count and level split from the real
// compiler, and the answer table with level overrides and, with a day open,
// the CR pick. One state; the preview, the table's handlers and Save are
// functions over it.
import { api } from './api';
import { answerTable, type AnswerTableOptions } from './answerTable';
import { el, run } from './el';
import {
  splitText,
  toggleCr,
  withLevel,
  type DayPromptJson,
  type PreviewJson,
  type PromptJson,
} from './model';
import {
  fieldsLayout,
  fillFields,
  promptFields,
  wireFields,
  type PromptFields,
} from './promptFields';
import { ruleBuilder } from './ruleBuilder';

const PREVIEW_DELAY_MS = 400;

export interface PromptPanelDeps {
  /** The open day's entry for this prompt (its CRs and day levels), or null. */
  daySlot(): DayPromptJson | null;
  /** CR picks a prompt may have that day (the theme's maxCR). */
  maxCr(): number;
  setDaySlot(next: DayPromptJson): void;
  saved(prompt: PromptJson): void;
}

interface PanelState {
  prompt: PromptJson | null;
  readonly f: PromptFields;
  readonly summary: HTMLElement;
  readonly table: HTMLElement;
  readonly status: HTMLElement;
  readonly deps: PromptPanelDeps;
  /** Runs a preview after the last change settles. */
  readonly schedule: () => void;
}

/** The count, the level split, the first problems and notes. */
function summaryOf(body: PreviewJson): { text: string; notes: string[] } {
  return {
    text: `${body.reach} answers reach the rule; ${body.rows.length} kept. ${splitText(body.levels)}`,
    notes: [...body.problems.map((p) => `Problem: ${p}`), ...body.warnings.slice(0, 5)],
  };
}

/** Level overrides (the prompt's, or the day's) and CR picks, from the table. */
function tableHandlers(s: PanelState): Pick<AnswerTableOptions, 'onLevel' | 'onCr'> {
  return {
    onLevel(id, level) {
      const slot = s.deps.daySlot();
      if (slot && s.f.dayOnly.checked) {
        s.deps.setDaySlot({ ...slot, levels: withLevel(slot.levels, id, level) });
      } else if (s.prompt)
        s.prompt = { ...s.prompt, levels: withLevel(s.prompt.levels, id, level) };
      s.schedule();
    },
    onCr(id) {
      const slot = s.deps.daySlot();
      if (slot) s.deps.setDaySlot(toggleCr(slot, id, s.deps.maxCr()));
      s.schedule();
    },
  };
}

async function preview(s: PanelState) {
  if (!s.prompt) return;
  const slot = s.deps.daySlot() ?? { promptId: s.prompt.id, cr: [] };
  s.summary.textContent = 'Counting…';
  const { ok, body } = await api.preview(s.prompt, slot);
  if (!ok) {
    s.summary.textContent = body.message ?? 'Preview failed';
    return s.table.replaceChildren();
  }
  const { text, notes } = summaryOf(body);
  s.summary.textContent = text;
  const levels = { ...(s.prompt.levels ?? {}), ...(slot.levels ?? {}) };
  const cr = s.deps.daySlot()?.cr ?? null;
  s.table.replaceChildren(
    ...notes.map((n) => el('p', { class: 'note' }, n)),
    answerTable(body.rows, { levels, cr, ...tableHandlers(s) }),
  );
}

async function save(s: PanelState) {
  if (!s.prompt) return;
  const next = { ...s.prompt, id: s.f.id.value };
  const { ok, body } = await api.savePrompt(next);
  s.status.textContent = body.message ?? (ok ? 'Saved' : 'Not saved');
  if (ok) s.deps.saved((s.prompt = next));
}

export function promptPanel(root: HTMLElement, deps: PromptPanelDeps) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const s: PanelState = {
    prompt: null,
    f: promptFields(),
    summary: el('p', { class: 'summary' }),
    table: el('div'),
    status: el('p', { class: 'note' }),
    deps,
    schedule: () => {
      clearTimeout(timer);
      timer = setTimeout(() => void preview(s), PREVIEW_DELAY_MS);
    },
  };
  const edit = (change: Partial<PromptJson>) => {
    if (s.prompt) s.prompt = { ...s.prompt, ...change };
    s.schedule();
  };
  wireFields(s.f, edit);
  const rules = ruleBuilder(
    (rule) => edit({ rule }),
    (text) => ((s.f.text.value = text), edit({ text })),
  );
  const saveButton = el('button', { type: 'button' }, 'Save prompt');
  saveButton.addEventListener(
    'click',
    run(() => save(s)),
  );
  const saveRow = el('div', { class: 'row' }, saveButton, s.status);
  root.replaceChildren(
    el('h2', {}, 'Prompt'),
    ...fieldsLayout(s.f),
    rules.el,
    saveRow,
    s.summary,
    s.table,
  );
  return {
    open(next: PromptJson) {
      s.prompt = next;
      fillFields(s.f, next);
      s.status.textContent = '';
      rules.set(next.rule);
      void preview(s);
    },
  };
}
