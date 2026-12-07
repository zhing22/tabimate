// More small mammals' coats (critterCoats.ts): the wolverine's pale side
// band and brow, the sugar glider's dark stripe from nose to tail, the
// numbat's white bands and eye stripe, the quokka's smile, the wombat's
// big bare nose. The body's, then what goes over the head.
import { ellipseOver, type Frame } from './critterParts.ts';
import { get, line, rect, set, type Grid } from './grid.ts';

type Coat = (g: Grid, f: Frame) => void;

/** The top of the drawing in column x. */
function topOf(g: Grid, x: number): number {
  for (let y = 0; y < g.size; y++) if (get(g, x, y) !== '.') return y;
  return g.size;
}

export const MORE_BODY = {
  // A pale band along the side from shoulder to rump.
  'side-band': (g, { bx, by, rx }) => {
    for (let x = Math.round(bx - rx + 1); x <= bx + rx - 1; x++) {
      const y = Math.round(by - 1 + Math.abs(x - bx) * 0.25);
      if (get(g, x, y) === 'b') set(g, x, y, 'h');
    }
  },
  // A dark stripe down the middle of the back, and the gliding fold.
  glider: (g, { bx, by, rx, ry }) => {
    for (let x = Math.round(bx - rx + 1); x <= bx + rx; x++) set(g, x, topOf(g, x), 'o');
    const y = Math.round(by + ry);
    rect(g, Math.round(bx - rx + 2), y, Math.round(bx + rx - 2), y, 'h');
  },
  // White bands across the lower back, wider towards the tail.
  numbat: (g, { bx, by, rx, ry }) => {
    for (let x = Math.round(bx - rx + 1); x < bx; x += 2)
      for (let y = Math.round(by - ry); y < by + 1; y++)
        if (get(g, x, y) === 'b') set(g, x, y, 'h');
  },
} satisfies Record<string, Coat>;

export const MORE_HEAD = {
  'side-band': (g, { hx, hy }) => rect(g, hx - 2, hy - 2, hx, hy - 2, 'h'), // the pale brow
  // The stripe runs on from the back over the crown to the nose.
  glider: (g, { hx, hy }) => {
    line(g, hx - 2, hy - 3, hx + 1, hy - 3, 'o');
    set(g, hx + 2, hy - 2, 'o');
  },
  // A black stripe through the eye, from the nose back to the ear, pale below.
  numbat: (g, { hx, hy, tip }) => {
    line(g, tip - 1, hy + 1, hx - 2, hy - 1, 'o');
    rect(g, hx - 1, hy + 1, hx + 1, hy + 1, 'h');
    set(g, hx + 1, hy - 1, 'e');
  },
  // A quokka's smile: the mouth curling up under its nose.
  smile: (g, { tip, hy }) => {
    set(g, tip - 1, hy + 2, 'o');
    set(g, tip - 2, hy + 2, 'o');
    set(g, tip - 3, hy + 1, 'o');
  },
  // A wombat's big bare nose over a broad muzzle.
  'big-nose': (g, { tip, hy }) => {
    ellipseOver(g, tip - 1, hy + 1.5, 1.5, 1.5, ['b', 's'], 'h');
    rect(g, tip - 1, hy, tip, hy + 1, 'o');
  },
} satisfies Record<string, Coat>;
