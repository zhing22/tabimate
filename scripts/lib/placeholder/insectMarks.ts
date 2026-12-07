// Marks several bugs share (insectLooks*.ts): stripes or spots over one
// segment.
import type { InsectFrame, InsectMark } from './insectLooks.ts';
import { get, set, type Grid, type Key } from './grid.ts';

/** Recolour the body pixels of the abdomen (or the thorax) in a pattern. */
export const onAbdomen =
  (rx: number, ry: number, fn: (dx: number, dy: number) => Key | null, on: Key = 'b'): InsectMark =>
  (g: Grid, f: InsectFrame) => {
    for (let y = Math.floor(f.by - ry - 1); y <= f.by + ry + 1; y++)
      for (let x = Math.floor(f.ax - rx - 1); x <= f.ax + rx + 1; x++) {
        if (get(g, x, y) !== on) continue;
        const k = fn(x - f.ax, y - f.by);
        if (k) set(g, x, y, k);
      }
  };
