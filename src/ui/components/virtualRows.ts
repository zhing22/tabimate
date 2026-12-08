// A scroll box that renders only the rows in view (v3 Step 7): a compiled
// prompt's answer list has thousands of rows. Rows are absolutely placed in a
// list as tall as all of them; each is measured once rendered (an opened row
// grows), and the rest use an estimate until then. A scroll only adds and
// removes rows: positions are worked out again only when a height changed.
// The row holding focus is never removed, and every row says where it sits
// in the whole list (aria-posinset of aria-setsize), so a screen reader hears
// "3,456 items", not the 30 in view.

export interface VirtualRowsOptions {
  /** A row's height before it is measured, px. */
  readonly estimatePx: number;
  /** Rows rendered beyond each edge of the view. */
  readonly overscan: number;
  /** Called with a row as it is removed (it scrolled away): to cancel work it started. */
  readonly release?: (el: HTMLElement) => void;
}

export interface VirtualRows {
  /** Shows these rows from the top, replacing any; `heightOf` gives each row's height before it is measured. */
  show(
    count: number,
    render: (index: number) => HTMLElement,
    heightOf?: (index: number) => number,
  ): void;
  /** Brings a row into view and returns it (keyboard focus moves this way). */
  reveal(index: number): HTMLElement | undefined;
  /** Rows changed height (one opened or closed): measure and place them again. */
  remeasure(): void;
  /** Renders the rows in view again where they are (their content changed). */
  redraw(): void;
  /** Scrolls so this row is at the top of the view. */
  jump(index: number): void;
  /** The row at the top of the view. */
  firstInView(): number;
}

interface State {
  readonly box: HTMLElement;
  readonly list: HTMLElement;
  readonly options: VirtualRowsOptions;
  render: (index: number) => HTMLElement;
  heights: Float64Array;
  /** Each row's top, from heights. */
  offsets: Float64Array;
  readonly rendered: Map<number, HTMLElement>;
}

/** Works out every row's top and the list's height, and moves the rendered rows. */
function place(s: State): void {
  let top = 0;
  s.heights.forEach((h, i) => {
    s.offsets[i] = top;
    top += h;
  });
  s.list.style.height = `${top}px`;
  for (const [i, el] of s.rendered) el.style.top = `${s.offsets[i]}px`;
}

/** Measures the rendered rows; true if any height changed. */
function measure(s: State): boolean {
  let changed = false;
  for (const [i, el] of s.rendered) {
    const h = el.offsetHeight;
    if (h > 0 && h !== s.heights[i]) {
      s.heights[i] = h;
      changed = true;
    }
  }
  return changed;
}

/** The first index whose row ends below `y`. */
function rowAt(s: State, y: number): number {
  let low = 0;
  let high = s.heights.length - 1;
  while (low < high) {
    const mid = (low + high) >> 1;
    if (s.offsets[mid]! + s.heights[mid]! <= y) low = mid + 1;
    else high = mid;
  }
  return Math.max(0, low);
}

/** The rows to render: those in view, with overscan. */
function range(s: State): readonly [number, number] {
  // A box not laid out yet (a closed <details>, tests) still renders a screenful.
  const view = s.box.clientHeight || s.options.estimatePx * s.options.overscan * 2;
  const { scrollTop } = s.box;
  return [
    Math.max(0, rowAt(s, scrollTop) - s.options.overscan),
    Math.min(s.heights.length - 1, rowAt(s, scrollTop + view) + s.options.overscan),
  ];
}

function create(s: State, i: number): void {
  const el = s.render(i);
  el.style.position = 'absolute';
  el.style.left = '0';
  el.style.right = '0';
  el.style.top = `${s.offsets[i]}px`;
  el.dataset['index'] = String(i);
  el.setAttribute('aria-setsize', String(s.heights.length));
  el.setAttribute('aria-posinset', String(i + 1));
  s.rendered.set(i, el);
  s.list.append(el);
}

/** Renders the rows in view and drops the rest (never the one holding focus). */
function layout(s: State): void {
  if (s.heights.length === 0) return;
  const [first, last] = range(s);
  for (const [i, el] of s.rendered) {
    if ((i >= first && i <= last) || el.contains(document.activeElement)) continue;
    el.remove();
    s.rendered.delete(i);
    s.options.release?.(el);
  }
  for (let i = first; i <= last; i++) if (!s.rendered.has(i)) create(s, i);
  if (measure(s)) place(s);
}

function clear(s: State): void {
  for (const el of s.rendered.values()) {
    el.remove();
    s.options.release?.(el);
  }
  s.rendered.clear();
}

export function virtualRows(
  box: HTMLElement,
  list: HTMLElement,
  options: VirtualRowsOptions,
): VirtualRows {
  const s: State = {
    box,
    list,
    options,
    render: () => document.createElement('li'),
    heights: new Float64Array(0),
    offsets: new Float64Array(0),
    rendered: new Map(),
  };
  list.style.position = 'relative';
  box.addEventListener('scroll', () => layout(s));
  return {
    show(count, render, heightOf) {
      clear(s);
      s.render = render;
      s.heights = new Float64Array(count).fill(options.estimatePx);
      if (heightOf) s.heights.forEach((_, i) => (s.heights[i] = heightOf(i)));
      s.offsets = new Float64Array(count);
      box.scrollTop = 0;
      place(s);
      layout(s);
    },
    reveal(index) {
      if (index < 0 || index >= s.heights.length) return undefined;
      const top = s.offsets[index]!;
      const bottom = top + s.heights[index]!;
      const view = box.clientHeight || options.estimatePx;
      if (top < box.scrollTop) box.scrollTop = top;
      else if (bottom > box.scrollTop + view) box.scrollTop = bottom - view;
      layout(s);
      return s.rendered.get(index);
    },
    remeasure() {
      if (measure(s)) place(s);
      layout(s);
    },
    redraw() {
      clear(s);
      layout(s);
    },
    jump(index) {
      box.scrollTop = s.offsets[Math.max(0, Math.min(index, s.offsets.length - 1))] ?? 0;
      layout(s);
    },
    firstInView: () => (s.heights.length ? rowAt(s, box.scrollTop) : 0),
  };
}
