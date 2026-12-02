// The rule builder (v3 Step 8): pick a template from the editor's registry
// (src/dev/editor/templates.ts), fill its blanks, and "Use" writes its text and
// rule; the rule itself is JSON below, editable for anything a template can't
// say (and, or, not). The JSON is what is saved. Built (ruleView), then wired.
import type { AnimalFilter } from '@/core/traits';
import { defaultValues, fillText, TEMPLATES, type PromptTemplate } from '../editor/templates';
import { el, field } from './el';

export interface RuleBuilder {
  readonly el: HTMLElement;
  /** Shows a prompt's rule. */
  set(rule: AnimalFilter): void;
}

function blankInputs(template: PromptTemplate, values: Record<string, string>) {
  return template.blanks.map((blank) => {
    const control = blank.options
      ? el('select', {}, ...blank.options.map((o) => el('option', { value: o.value }, o.label)))
      : el('input', { type: 'text' });
    control.value = values[blank.name] ?? '';
    control.addEventListener('input', () => (values[blank.name] = control.value));
    return field(blank.label, control);
  });
}

function ruleView() {
  const templates = TEMPLATES.filter((t) => t.id !== 'free');
  const v = {
    pick: el('select', {}, ...templates.map((t) => el('option', { value: t.id }, t.label))),
    blanks: el('div', { class: 'blanks' }),
    use: el('button', { type: 'button' }, 'Use template'),
    json: el('textarea', { rows: '6', spellcheck: 'false', class: 'rule-json' }),
    note: el('p', { class: 'note' }),
  };
  const root = el(
    'fieldset',
    {},
    el('legend', {}, 'Rule'),
    field('Template', v.pick),
    v.blanks,
    v.use,
    field('Rule (JSON)', v.json),
    v.note,
  );
  return { ...v, root };
}

/**
 * `onRule` hears every rule the JSON or a template gives; `onText` the text a
 * template writes (the prompt text field keeps it, editable).
 */
export function ruleBuilder(
  onRule: (rule: AnimalFilter) => void,
  onText: (text: string) => void,
): RuleBuilder {
  const v = ruleView();
  let values: Record<string, string> = {};
  const template = () => TEMPLATES.find((t) => t.id === v.pick.value)!;
  const showBlanks = () => {
    values = { ...defaultValues(template()) };
    v.blanks.replaceChildren(...blankInputs(template(), values));
  };
  v.pick.addEventListener('change', showBlanks);
  v.use.addEventListener('click', () => {
    const rule = template().toFilter(values);
    if (!rule) return;
    v.json.value = JSON.stringify(rule, null, 2);
    onText(fillText(template(), values));
    onRule(rule);
  });
  v.json.addEventListener('input', () => {
    try {
      onRule(JSON.parse(v.json.value) as AnimalFilter);
      v.note.textContent = '';
    } catch {
      v.note.textContent = 'Not valid JSON yet.';
    }
  });
  showBlanks();
  return { el: v.root, set: (rule) => (v.json.value = JSON.stringify(rule, null, 2)) };
}
