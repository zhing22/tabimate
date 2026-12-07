// Marks several bigger mammals share (beastLooks*.ts): spots, rosettes,
// stripes, a mane, a shaggy skirt, a hump, horns.
import type { BeastFrame, Mark } from './beastLooks.ts';
import { get, line, rect, set, type Grid, type Key } from './grid.ts';

/** Recolours a drawn pixel, leaving the space around it empty. */
export function paint(g: Grid, x: number, y: number, k: Key, on: readonly Key[] = ['b', 's', 'h']) {
  if (on.includes(get(g, Math.round(x), Math.round(y)))) set(g, x, y, k);
}

/** Every fur pixel of the body (not the belly), for patterns. */
export function eachFur(g: Grid, f: BeastFrame, k: (x: number, y: number) => Key | null): void {
  for (let y = Math.floor(f.by - f.ry - 1); y <= Math.ceil(f.by + f.ry); y++)
    for (let x = Math.floor(f.bx - f.rx); x <= Math.ceil(f.bx + f.rx); x++) {
      if (get(g, x, y) !== 'b') continue;
      const to = k(x, y);
      if (to) set(g, x, y, to);
    }
}

/** The top of the drawing in column x, from row `from` down. */
export function topOf(g: Grid, x: number, from = 0): number {
  for (let y = from; y < g.size; y++) if (get(g, x, y) !== '.') return y;
  return g.size;
}

/** Spots in a scattered grid, `every` px apart. */
export const spots =
  (k: Key, every: number, shift = 0): Mark =>
  (g, f) =>
    eachFur(g, f, (x, y) => ((x * 2 + y * 3 + shift) % every === 0 && y % 2 === 0 ? k : null));

/** Dark rings with the base inside: an ocelot's chains of rosettes. */
export const rosettes: Mark = (g, f) =>
  eachFur(g, f, (x, y) => {
    const [cx, cy] = [(x + y * 2) % 4, y % 3];
    if (cy === 0) return cx === 0 ? null : 'o';
    return cx === 0 || cx === 3 ? 'o' : 's';
  });

/** Upright stripes over the back, from `from` (0 rump, 1 shoulder) along `to`. */
export const backStripes =
  (k: Key, from: number, to: number, depth: number): Mark =>
  (g, f) => {
    const x0 = f.bx - f.rx + 1;
    for (let x = Math.round(x0 + from * 2 * f.rx); x <= x0 + to * 2 * f.rx; x += 2) {
      const top = topOf(g, x);
      for (let y = top; y < top + depth; y++) paint(g, x, y, k, ['b']);
    }
  };

/** A crest of bristles along the back, from the rump forward to the head. */
export const mane =
  (k: Key, from = 0.2, spiky = true): Mark =>
  (g, f) => {
    const x0 = f.bx - f.rx;
    for (let x = Math.round(x0 + from * 2 * f.rx); x <= f.hx - 1; x++) {
      const top = topOf(g, x, 2);
      if (top >= f.by) continue; // a gap in the outline (between head and back)
      set(g, x, top - 1, k);
      if (spiky && x % 2 === 0) set(g, x, top - 2, k);
    }
  };

/** A shaggy skirt of long hair hanging from the belly in locks, swaying a little. */
export const skirt =
  (k: Key, length: number): Mark =>
  (g, f) => {
    const y0 = Math.round(f.by + f.ry);
    for (let x = Math.round(f.bx - f.rx + 1); x <= f.bx + f.rx - 1; x++) {
      const end = y0 + length - ((x + f.phase) % 3 === 0 ? 1 : 0) - (x % 2 ? 0 : 1);
      rect(g, x, y0, x, Math.min(end, f.ground - 1), k);
    }
  };

/** A hump over the shoulders. */
export const hump =
  (k: Key, w: number, h: number): Mark =>
  (g, { bx, by, rx, ry }) => {
    for (let x = Math.round(bx + rx - 2 * w); x <= bx + rx - 1; x++) {
      const t = (x - (bx + rx - w - 1)) / w;
      const up = Math.round(h * Math.sqrt(Math.max(0, 1 - t * t)));
      rect(g, x, Math.round(by - ry - up), x, Math.round(by - ry + 1), k);
    }
  };

/** The fur from the shoulders forward in another colour (a bison's dark cape). */
export const frontHalf =
  (k: Key, from: number): Mark =>
  (g, f) =>
    eachFur(g, f, (x) => (x >= f.bx - f.rx + from * 2 * f.rx ? k : null));

/** A pale patch on the back (a muskox's saddle). */
export const saddle =
  (k: Key): Mark =>
  (g, f) => {
    for (let x = Math.round(f.bx - 2); x <= f.bx + 1; x++) paint(g, x, topOf(g, x, 2), k, ['b']);
  };

/**
 * Horns or antlers from the crown: a path of x,y offsets from the back of the
 * head's top, as "0,0 -1,-2 -2,-4" (each pair joined by a line).
 */
export const horns =
  (k: Key, path: string): Mark =>
  (g, { hx, hy, r }) => {
    const [x0, y0] = [Math.round(hx - 1), Math.round(hy - r + 1)];
    const points = path.split(' ').map((p) => p.split(',').map(Number) as [number, number]);
    for (let i = 1; i < points.length; i++) {
      const [ax, ay] = points[i - 1]!;
      const [bx, by] = points[i]!;
      line(g, x0 + ax, y0 + ay, x0 + bx, y0 + by, k);
    }
  };
