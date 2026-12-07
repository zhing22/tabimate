// How a bigger mammal stands (beast.ts), a registry by stance: on four legs
// that step, or (sea lions, walruses) on front flippers with the hind
// flippers fanned out behind.
import type { BeastFrame, BeastLook } from './beastLooks.ts';
import { ellipse, get, line, rect, set, type Grid, type Key } from './grid.ts';

type Stance = (g: Grid, f: BeastFrame, look: BeastLook) => void;

/** A leg from (x, top) to the ground; the one stepping forward lifts. */
function leg(g: Grid, x: number, top: number, f: BeastFrame, step: number, w: number, k: Key) {
  const foot = f.ground - (step > 0 ? 1 : 0);
  rect(g, x + step, top, x + step + w - 1, foot, k);
  return foot;
}

/** The lower rows of a near leg in another colour (socks, hooves). */
function socks(g: Grid, x: number, foot: number, w: number, look: BeastLook) {
  if (!look.socks) return;
  const [k, rows] = look.socks;
  for (let y = foot - rows + 1; y <= foot; y++)
    for (let dx = 0; dx < w; dx++) if (get(g, x + dx, y) !== '.') set(g, x + dx, y, k);
}

const four: Stance = (g, f, look) => {
  const { bx, by, rx, ry, s } = f;
  const w = look.legWidth ?? 2;
  const top = Math.round(by + ry - 1);
  const hind = Math.round(bx - rx + 1.5);
  const front = Math.round(bx + rx - 1.5 - w);
  leg(g, hind + 1, top, f, -s, w, 's'); // far legs
  leg(g, front + 1, top, f, s, w, 's');
  ellipse(g, bx, by, rx, ry, 'b');
  const k = look.legKey ?? 'b';
  for (const [x, step] of [
    [hind, s],
    [front, -s],
  ] as const) {
    const foot = leg(g, x, top, f, step, w, k);
    socks(g, x + step, foot, w, look);
  }
};

/** Propped on the front flippers, the hind ones fanned behind, galumphing. */
const flipper: Stance = (g, f) => {
  const { bx, by, rx, ry, s, ground } = f;
  const back = Math.round(bx - rx + 2);
  rect(g, back - 2, ground - 1, back, ground, 's'); // hind flippers, fanned
  set(g, back - 3, ground, 's');
  const fx = Math.round(bx + rx - 3);
  line(g, fx + 1, by, fx + 3 + s, ground, 's'); // far front flipper
  ellipse(g, bx, by, rx, ry, 'b');
  for (const dx of [0, 1]) line(g, fx + dx, by + 1, fx + 1 + dx - s, ground, 'b'); // near one
  set(g, fx + 3 - s, ground, 'b'); // its tip, pointing forward
};

export const STANCES: Readonly<Record<NonNullable<BeastLook['stance']>, Stance>> = {
  four,
  flipper,
};
