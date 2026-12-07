// Dev only (dev/sprites.html, v3 Step 10): one sheet's card on the review
// page: every animal it draws walking at game scale on the chosen biome, its
// palette drafts on the same ground, its tier and review, and Approve /
// Needs work.
import type { Portraits } from '@/core/portrait';
import type { Animal } from '@/core/types';
import { portrait } from '@/ui/components/portrait';
import { saveReview, STAGE, type Review } from './data';

export interface CardInput {
  readonly sheet: string;
  readonly tier: string;
  /** Every animal the sheet draws (the catalogue's, or a stand-in for a database-only sheet). */
  readonly animals: readonly Animal[];
  /** Animals standing for this sheet's palette drafts (ids "draft:<animal>"). */
  readonly drafts: readonly Animal[];
  readonly review: Review | undefined;
}

export interface CardView {
  readonly stage: string;
  readonly scale: number;
  readonly portraits: Portraits;
}

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = '') =>
  Object.assign(document.createElement(tag), { className: cls, textContent: text });

/** One animal walking on the biome's ground, at the game's scale. */
function stage(animal: Animal, view: CardView, caption: string): HTMLElement {
  const box = el('figure', 'stage');
  box.style.backgroundImage = `url("${view.stage}")`;
  box.style.width = `${STAGE.width * view.scale}px`;
  box.style.height = `${(STAGE.above + STAGE.below) * view.scale}px`;
  box.style.backgroundSize = '100% 100%';
  const sprite = portrait(animal, false, {
    scale: view.scale,
    portraits: view.portraits,
    walking: true,
  });
  sprite.style.bottom = `${STAGE.below * view.scale}px`;
  box.append(sprite, el('figcaption', '', caption));
  return box;
}

function reviewControls(input: CardInput, onSaved: (review: Review) => void): HTMLElement {
  const note = Object.assign(el('input', 'note'), { placeholder: 'note (what needs work)' });
  note.value = input.review?.note ?? '';
  const status = el('span', 'status', input.review?.status ?? 'not reviewed');
  const mark = (review: Review) => () =>
    void saveReview(input.sheet, review).then((message) => {
      status.textContent = message;
      onSaved(review);
    });
  const approve = el('button', '', 'Approve');
  approve.addEventListener('click', mark({ status: 'approved' }));
  const flag = el('button', '', 'Needs work');
  flag.addEventListener('click', () => mark({ status: 'needs-work', note: note.value })());
  const row = el('div', 'controls');
  row.append(approve, flag, note, status);
  return row;
}

export function sheetCard(
  input: CardInput,
  view: CardView,
  onSaved: (r: Review) => void,
): HTMLElement {
  const card = el('article', `sheet-card sheet-card--${input.review?.status ?? 'open'}`);
  const head = el('h2', '', input.sheet);
  head.append(el('span', `tier tier--${input.tier}`, input.tier));
  const stages = el('div', 'stages');
  for (const animal of input.animals) stages.append(stage(animal, view, animal.display));
  for (const draft of input.drafts) stages.append(stage(draft, view, `${draft.display} (draft)`));
  card.append(head, stages, reviewControls(input, onSaved));
  return card;
}
