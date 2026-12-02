// The prompt panel (v3 Step 8): a prompt's fields (promptFields.ts), its rule
// (ruleBuilder.ts), a live answer count and level split from the real
// compiler, and the answer table with level overrides and, with a day open,
// the CR pick.
import { api } from './api';
import { answerTable } from './answerTable';
import { el, run } from './el';
import {
  splitText,
  toggleCr,
  withLevel,
  type DayPromptJson,
  type PreviewJson,
  type PromptJson,
} from './model';
import { fieldsLayout, fillFields, promptFields, wireFields } from './promptFields';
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

/** The count, the level split, the first problems and notes. */
function summaryOf(body: PreviewJson): { text: string; notes: string[] } {
  return {
    text: `${body.reach} answers reach the rule; ${body.rows.length} kept. ${splitText(body.levels)}`,
    notes: [...body.problems.map((p) => `Problem: ${p}`), ...body.warnings.slice(0, 5)],
  };
}

export function promptPanel(root: HTMLElement, deps: PromptPanelDeps) {
  const f = promptFields();
  let prompt: PromptJson | null = null;
  const summary = el('p', { class: 'summary' });
  const table = el('div');
  const status = el('p', { class: 'note' });
  let timer: ReturnType<typeof setTimeout> | undefined;
  const schedule = () => {
    clearTimeout(timer);
    timer = setTimeout(() => void preview(), PREVIEW_DELAY_MS);
  };
  const edit = (change: Partial<PromptJson>) => {
    if (prompt) prompt = { ...prompt, ...change };
    schedule();
  };
  wireFields(f, edit);
  const rules = ruleBuilder(
    (rule) => edit({ rule }),
    (text) => ((f.text.value = text), edit({ text })),
  );
  const handlers = {
    onLevel(id: string, level: number | null) {
      const slot = deps.daySlot();
      if (slot && f.dayOnly.checked) {
        deps.setDaySlot({ ...slot, levels: withLevel(slot.levels, id, level) });
      } else edit({ levels: withLevel(prompt?.levels, id, level) });
      schedule();
    },
    onCr(id: string) {
      const slot = deps.daySlot();
      if (slot) deps.setDaySlot(toggleCr(slot, id, deps.maxCr()));
      schedule();
    },
  };

  async function preview() {
    if (!prompt) return;
    const slot = deps.daySlot() ?? { promptId: prompt.id, cr: [] };
    summary.textContent = 'Counting…';
    const { ok, body } = await api.preview(prompt, slot);
    if (!ok) {
      summary.textContent = body.message ?? 'Preview failed';
      return table.replaceChildren();
    }
    const { text, notes } = summaryOf(body);
    summary.textContent = text;
    const levels = { ...(prompt.levels ?? {}), ...(slot.levels ?? {}) };
    const cr = deps.daySlot()?.cr ?? null;
    table.replaceChildren(
      ...notes.map((n) => el('p', { class: 'note' }, n)),
      answerTable(body.rows, { levels, cr, ...handlers }),
    );
  }

  const save = el('button', { type: 'button' }, 'Save prompt');
  save.addEventListener(
    'click',
    run(async () => {
      if (!prompt) return;
      const next = { ...prompt, id: f.id.value };
      const { ok, body } = await api.savePrompt(next);
      status.textContent = body.message ?? (ok ? 'Saved' : 'Not saved');
      if (ok) deps.saved((prompt = next));
    }),
  );
  root.replaceChildren(
    el('h2', {}, 'Prompt'),
    ...fieldsLayout(f),
    rules.el,
    el('div', { class: 'row' }, save, status),
    summary,
    table,
  );

  return {
    open(next: PromptJson) {
      prompt = next;
      fillFields(f, next);
      status.textContent = '';
      rules.set(next.rule);
      void preview();
    },
  };
}
