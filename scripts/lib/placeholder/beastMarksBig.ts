// Marks the big hoofed animals and cats share (beastLooks*.ts): a zebra's
// stripes from nose to hoof, a giraffe's patches, humps, a flank stripe,
// thin pale stripes, a tapir's white saddle, rhino horns.
import type { Mark } from './beastLooks.ts';
import { eachFur, paint, topOf } from './beastMarks.ts';
import { get, line, rect, set, type Grid, type Key } from './grid.ts';

/** Every drawn pixel of one of `on`, anywhere in the frame. */
export function eachDrawn(g: Grid, on: readonly Key[], k: (x: number, y: number) => Key | null) {
  for (let y = 0; y < g.size; y++)
    for (let x = 0; x < g.size; x++) {
      if (!on.includes(get(g, x, y))) continue;
      const to = k(x, y);
      if (to) set(g, x, y, to);
    }
}

/**
 * A zebra's stripes, a face mark so they run up the neck too: upright on
 * the body and neck every `every` px, across the legs, a black muzzle; the
 * face left plain so the eye shows, and the pale belly (if `belly`).
 */
export const zebraStripes =
  (every: number, belly: boolean): Mark =>
  (g, f) =>
    eachDrawn(g, belly ? ['b'] : ['b', 'h'], (x, y) => {
      if (x >= f.tip - 1) return 'o';
      if (x > f.hx - f.r && y < f.hy + f.r) return null;
      if (y > f.by + f.ry) return y % 2 ? 'o' : null;
      return x % every === 0 ? 'o' : null;
    });

/** A giraffe's patches: the base in blocks, parted by a pale network; pale legs. */
export const giraffePatches: Mark = (g, f) =>
  eachDrawn(g, ['b'], (x, y) => {
    if (y > f.by + f.ry) return 'h';
    if (x > f.hx - f.r && y < f.hy + f.r) return null; // not on the face
    return x % 3 === 0 || y % 3 === 0 ? 'h' : null;
  });

/** A hump on the back, centred `at` (0 rump, 1 shoulders) along it. */
export const humpAt =
  (at: number, w: number, h: number, k: Key = 'b'): Mark =>
  (g, { bx, by, rx, ry }) => {
    const cx = bx - rx + at * 2 * rx;
    for (let x = Math.round(cx - w); x <= cx + w; x++) {
      const t = (x - cx) / (w + 0.5);
      const up = Math.round(h * Math.sqrt(Math.max(0, 1 - t * t)));
      if (up > 0) rect(g, x, Math.round(by - ry - up + 1), x, Math.round(by - ry + 1), k);
    }
  };

/** A dark band along the flank, from shoulder to rump. */
export const flankStripe =
  (k: Key, dy = 0): Mark =>
  (g, f) =>
    eachFur(g, f, (x, y) => (y === Math.round(f.by + dy) && x < f.bx + f.rx - 1 ? k : null));

/** Thin pale stripes down the sides (a kudu's). */
export const thinStripes =
  (k: Key, every: number): Mark =>
  (g, f) =>
    eachFur(g, f, (x, y) => (x % every === 0 && y < f.by + 1 && x < f.bx + f.rx - 1 ? k : null));

/** The fur from the middle back to the rump in another colour (a tapir's saddle). */
export const rearHalf =
  (k: Key, to: number): Mark =>
  (g, f) =>
    eachFur(g, f, (x) => (x <= f.bx - f.rx + to * 2 * f.rx ? k : null));

/** Horns on the snout: a big front one, broad at the base and curving back, and a smaller one behind. */
export const noseHorns =
  (front: number, back: number, k: Key = 'h'): Mark =>
  (g, { tip, hy }) => {
    const y = Math.round(hy);
    rect(g, tip - 1, y - 1, tip, y, k);
    line(g, tip, y - 1, tip - 1, y - front + 1, k);
    if (back > 0) line(g, tip - 3, y - 1, tip - 3, y - back, k);
  };

/** A crest of hair standing up along the neck (a zebra's, a wildebeest's). */
export const neckMane =
  (k: Key): Mark =>
  (g, f) => {
    for (let x = Math.round(f.bx + f.rx - 3); x < f.hx - 1; x++) paint(g, x, topOf(g, x, 1), k);
  };
