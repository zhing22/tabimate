// Marks several fish share (finfishLooks*.ts): bands, stripes, spots.
import type { FinFrame, FinMark } from './finfishLooks.ts';
import { get, set, type Grid, type Key } from './grid.ts';

/** Recolours a drawn pixel of the body, leaving the space around it empty. */
export function paint(g: Grid, x: number, y: number, k: Key, on: readonly Key[] = ['b', 's', 'h']) {
  if (on.includes(get(g, Math.round(x), Math.round(y)))) set(g, x, y, k);
}

/** Every body pixel in the body's box, for patterns. */
export function eachScale(g: Grid, f: FinFrame, k: (x: number, y: number) => Key | null): void {
  for (let y = Math.floor(f.cy - f.ry); y <= Math.ceil(f.cy + f.ry); y++)
    for (let x = Math.floor(f.cx - f.rx); x <= Math.ceil(f.cx + f.rx); x++) {
      if (!['b', 's', 'h'].includes(get(g, x, y))) continue;
      const to = k(x, y);
      if (to) set(g, x, y, to);
    }
}

/** An upright band across the body at x (offset from the centre), `w` wide. */
export const band =
  (dx: number, w: number, k: Key, edge?: Key): FinMark =>
  (g, f) => {
    const x0 = Math.round(f.cx + dx);
    eachScale(g, f, (x) =>
      x >= x0 && x < x0 + w ? k : edge && (x === x0 - 1 || x === x0 + w) ? edge : null,
    );
  };

/** Upright stripes every `every` px. */
export const stripes =
  (k: Key, every: number, from = 0): FinMark =>
  (g, f) =>
    eachScale(g, f, (x) => ((x + from) % every === 0 && x < f.tip - 3 ? k : null));

/** Scattered spots over the upper (or the whole) body. */
export const spots =
  (k: Key, every: number, upper: boolean): FinMark =>
  (g, f) =>
    eachScale(g, f, (x, y) =>
      (x * 3 + y * 2) % every === 0 && (!upper || y < f.cy) && x < f.tip - 3 ? k : null,
    );
