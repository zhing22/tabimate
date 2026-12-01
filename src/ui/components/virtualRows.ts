// A scroll box that renders only the rows in view (v3 Step 7): a compiled
// prompt's answer list has thousands of rows. Rows are absolutely placed in a
// list as tall as all of them; each is measured once rendered (an opened row
// grows), and the rest use an estimate until then.

export interface VirtualRowsOptions {
  /** A row's height before it is measured, px. */
  readonly estimatePx: number;
  /** Rows rendered beyond each edge of the view. */
  readonly overscan: number;
}

export interface VirtualRows {
  /** Shows these rows from the top, replacing any. */
  show(count: number, render: (index: number) => HTMLElement): void;
  /** Brings a row into view and returns it (keyboard focus moves this way). */
  reveal(index: number): HTMLElement | undefined;
  /** Rows changed height (one opened or closed): measure and place them again. */
  remeasure(): void;
  /** Renders the rows in view again where they are (their content changed). */
  redraw(): void;
}

/** The first index whose row ends below `y` (offsets are each row's top, ascending). */
function rowAt(offsets: Float64Array, heights: Float64Array, y: number): number {
  let low = 0;
  let high = heights.length - 1;
  while (low < high) {
    const mid = (low + high) >> 1;
    if (offsets[mid]! + heights[mid]! <= y) low = mid + 1;
    else high = mid;
  }
  return Math.max(0, low);
}

export function virtualRows(
  box: HTMLElement,
  list: HTMLElement,
  options: VirtualRowsOptions,
): VirtualRows {
  let render: (index: number) => HTMLElement = () => document.createElement('li');
  let heights = new Float64Array(0);
  let offsets = new Float64Array(0);
  const rendered = new Map<number, HTMLElement>();
  list.style.position = 'relative';

  const place = () => {
    let top = 0;
    heights.forEach((h, i) => {
      offsets[i] = top;
      top += h;
    });
    list.style.height = `${top}px`;
    for (const [i, el] of rendered) el.style.top = `${offsets[i]}px`;
  };

  /** Measures the rendered rows; true if any height changed. */
  const measure = () => {
    let changed = false;
    for (const [i, el] of rendered) {
      const h = el.offsetHeight;
      if (h > 0 && h !== heights[i]) {
        heights[i] = h;
        changed = true;
      }
    }
    return changed;
  };

  const layout = () => {
    if (heights.length === 0) return;
    // A box not laid out yet (a closed <details>, tests) still renders a screenful.
    const view = box.clientHeight || options.estimatePx * options.overscan * 2;
    const first = Math.max(0, rowAt(offsets, heights, box.scrollTop) - options.overscan);
    const last = Math.min(
      heights.length - 1,
      rowAt(offsets, heights, box.scrollTop + view) + options.overscan,
    );
    for (const [i, el] of rendered) {
      if (i < first || i > last) {
        el.remove();
        rendered.delete(i);
      }
    }
    for (let i = first; i <= last; i++) {
      if (rendered.has(i)) continue;
      const el = render(i);
      el.style.position = 'absolute';
      el.style.left = '0';
      el.style.right = '0';
      el.dataset['index'] = String(i);
      rendered.set(i, el);
      list.append(el);
    }
    measure();
    place();
  };

  box.addEventListener('scroll', layout);
  return {
    show(count, renderRow) {
      render = renderRow;
      for (const el of rendered.values()) el.remove();
      rendered.clear();
      heights = new Float64Array(count).fill(options.estimatePx);
      offsets = new Float64Array(count);
      box.scrollTop = 0;
      place();
      layout();
    },
    reveal(index) {
      if (index < 0 || index >= heights.length) return undefined;
      const top = offsets[index]!;
      const view = box.clientHeight || options.estimatePx;
      if (top < box.scrollTop) box.scrollTop = top;
      else if (top + heights[index]! > box.scrollTop + view) {
        box.scrollTop = top + heights[index]! - view;
      }
      layout();
      return rendered.get(index);
    },
    remeasure() {
      if (measure()) place();
      layout();
    },
    redraw() {
      for (const el of rendered.values()) el.remove();
      rendered.clear();
      layout();
    },
  };
}
