// The prompt panel's form (v3 Step 8): its inputs, what each edit changes,
// filling them from a prompt, and how they are laid out.
import { el, field } from './el';
import type { PromptJson } from './model';

export type PromptFields = ReturnType<typeof promptFields>;

export function promptFields() {
  return {
    id: el('input', { type: 'text' }),
    text: el('input', { type: 'text', class: 'wide' }),
    category: el('input', { type: 'text' }),
    difficulty: el(
      'select',
      {},
      ...['easy', 'medium', 'hard'].map((d) => el('option', { value: d }, d)),
    ),
    specific: el('input', { type: 'checkbox' }),
    water: el('input', { type: 'checkbox' }),
    /** Level changes go to the open day, not the prompt. */
    dayOnly: el('input', { type: 'checkbox' }),
  };
}

/** Every field's edit, as a change to the prompt. */
export function wireFields(f: PromptFields, edit: (change: Partial<PromptJson>) => void) {
  f.text.addEventListener('input', () => edit({ text: f.text.value }));
  f.category.addEventListener('input', () => edit({ category: f.category.value }));
  f.difficulty.addEventListener('change', () =>
    edit({ difficulty: f.difficulty.value as PromptJson['difficulty'] }),
  );
  f.specific.addEventListener('change', () => edit({ specific: f.specific.checked }));
  f.water.addEventListener('change', () => edit({ tags: f.water.checked ? ['water'] : [] }));
}

export function fillFields(f: PromptFields, prompt: PromptJson) {
  f.id.value = prompt.id;
  f.text.value = prompt.text;
  f.category.value = prompt.category;
  f.difficulty.value = prompt.difficulty;
  f.specific.checked = prompt.specific ?? false;
  f.water.checked = prompt.tags?.includes('water') ?? false;
}

export const fieldsLayout = (f: PromptFields) => [
  el(
    'div',
    { class: 'row' },
    field('Id', f.id),
    field('Category', f.category),
    field('Difficulty', f.difficulty),
  ),
  field('Text', f.text),
  el(
    'div',
    { class: 'row' },
    field('Specific (narrow by design)', f.specific),
    field('Water (Fishy Friday)', f.water),
    field('Level changes for this day only', f.dayOnly),
  ),
];
