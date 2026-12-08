// The Animal atlas's grid: rows of compact cells (the sprite's still, the
// name on one line, a corner mark for where its sprite and its colours come
// from), and header rows when grouped by archetype. Only the rows in view are
// rendered (ui/components/virtualRows.ts); a row that scrolls away cancels
// its cells' portrait requests (portraitQueue.ts).
import { ANIMAL_ATLAS } from '@/config/animalAtlas';
import { virtualRows } from '@/ui/components/virtualRows';
import type { AtlasAnimal } from './catalogueFormat';
import type { GridRow } from './filters';
import type { Looks } from './looks';
import type { PortraitQueue } from './portraitQueue';

export interface GridView {
  readonly order: readonly AtlasAnimal[];
  readonly rows: readonly GridRow[];
  readonly scale: number;
  /** A data URL of the chosen biome's ground behind each sprite, or none (cream). */
  readonly stage: string | undefined;
}

export interface AtlasGrid {
  show(view: GridView): void;
  jump(row: number): void;
  /** The row at the top of the view. */
  firstRow(): number;
}

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text = '') =>
  Object.assign(document.createElement(tag), { className: cls, textContent: text });

/** The marks' letters: sprite source (B, F, C) and colours (own, draft, seeded, none). */
const SPRITE_MARK = { bespoke: 'B', family: 'F', class: 'C' } as const;

export function atlasGrid(
  box: HTMLElement,
  deps: { readonly looks: Looks; readonly queue: PortraitQueue; open(a: AtlasAnimal): void },
): AtlasGrid {
  const cancels = new WeakMap<HTMLElement, (() => void)[]>();
  const list = el('div', 'atlas-list');
  box.append(list);
  const rows = virtualRows(box, list, {
    estimatePx: ANIMAL_ATLAS.cell[2]![1],
    overscan: ANIMAL_ATLAS.overscan,
    release: (row) => cancels.get(row)?.forEach((cancel) => cancel()),
  });

  function cell(a: AtlasAnimal, view: GridView, row: HTMLElement): HTMLElement {
    const button = el('button', `atlas-cell atlas-cell--${a.sprite}`);
    button.type = 'button';
    button.title = `${a.display}${a.scientific ? ` (${a.scientific})` : ''}`;
    const pic = el('span', 'atlas-cell__pic', a.emoji);
    if (view.stage) pic.style.backgroundImage = `url("${view.stage}")`;
    const look = deps.looks.of(a.id);
    if (look) {
      const cancel = deps.queue.request(look, (image) => {
        if (!image) return;
        const img = Object.assign(document.createElement('img'), { src: image.src, alt: '' });
        img.width = image.width * view.scale;
        img.height = image.height * view.scale;
        if (image.facesLeft) img.classList.add('atlas-cell__flip');
        pic.replaceChildren(img);
      });
      cancels.set(row, [...(cancels.get(row) ?? []), cancel]);
    }
    const marks = el('span', 'atlas-cell__marks');
    marks.append(
      el('span', `atlas-mark atlas-mark--${a.sprite}`, SPRITE_MARK[a.sprite]),
      el('span', `atlas-dot atlas-dot--${a.paletteSource}`),
    );
    button.append(pic, el('span', 'atlas-cell__name', a.display), marks);
    button.addEventListener('click', () => deps.open(a));
    return button;
  }

  function render(view: GridView, index: number): HTMLElement {
    const r = view.rows[index]!;
    if (r.kind === 'header')
      return el('div', 'atlas-header', `${r.archetype} · ${r.count.toLocaleString('en')}`);
    const row = el('div', 'atlas-row');
    for (let i = r.from; i < r.to; i++) row.append(cell(view.order[i]!, view, row));
    return row;
  }

  return {
    show(view) {
      list.style.setProperty('--cell-w', `${ANIMAL_ATLAS.cell[view.scale]![0]}px`);
      list.style.setProperty('--cell-h', `${ANIMAL_ATLAS.cell[view.scale]![1]}px`);
      const height = (i: number) =>
        view.rows[i]!.kind === 'header' ? ANIMAL_ATLAS.headerPx : ANIMAL_ATLAS.cell[view.scale]![1];
      rows.show(view.rows.length, (i) => render(view, i), height);
    },
    jump: (row) => rows.jump(row),
    firstRow: () => rows.firstInView(),
  };
}
