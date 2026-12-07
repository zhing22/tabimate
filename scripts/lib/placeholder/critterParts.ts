// Small mammals' frame layout and ears (critter.ts), a registry by kind
// (critterLooks.ts): a mouse's big pink-lined ears, a squirrel's tufts...
import type { CritterLook, EarKind } from './critterLooks.ts';
import { ellipse, get, line, rect, set, type Grid, type Key } from './grid.ts';

/** Where a frame's parts go: the body centre and radii, the head centre, the nose's x. */
export interface Frame {
  readonly ground: number;
  readonly phase: number;
  readonly bx: number;
  readonly by: number;
  readonly rx: number;
  readonly ry: number;
  readonly hx: number;
  readonly hy: number;
  readonly tip: number;
}

/** An ellipse painted only over pixels already one of `on` (a belly on the body). */
export function ellipseOver(
  g: Grid,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  on: readonly Key[],
  k: Key,
): void {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const dx = (x - cx) / (rx + 0.5);
      const dy = (y - cy) / (ry + 0.5);
      if (dx * dx + dy * dy <= 1 && on.includes(get(g, x, y))) set(g, x, y, k);
    }
}

export type Part = (g: Grid, f: Frame, look: CritterLook) => void;

/** Ears at the back of the head's crown: the far one darker and a step forward. */
const EARS: Readonly<Record<EarKind, Part>> = {
  big: (g, { hx, hy }, look) => roundEars(g, hx - 1, hy - look.head, 2),
  round: (g, { hx, hy }, look) => roundEars(g, hx - 1, hy - look.head, 1.5),
  small: (g, { hx, hy }, look) => {
    const y = Math.round(hy - look.head);
    rect(g, hx, y - 1, hx + 1, y, 's');
    rect(g, hx - 2, y - 1, hx - 1, y, 'b');
    set(g, hx - 1, y, 'a');
  },
  tuft: (g, f, look) => {
    EARS.small(g, f, look);
    const y = Math.round(f.hy - look.head) - 2;
    line(g, f.hx + 1, y, f.hx + 1, y - 1, 's');
    line(g, f.hx - 2, y, f.hx - 2, y - 2, 'b'); // the red squirrel's tufts
  },
  pointy: (g, { hx, hy }, look) => {
    const y = Math.round(hy - look.head);
    line(g, hx + 1, y, hx + 2, y - 2, 's');
    rect(g, hx - 2, y - 1, hx - 1, y, 'b');
    set(g, hx - 2, y - 2, 'b');
    set(g, hx - 1, y, 'a');
  },
  tiny: (g, { hx, hy }, look) => set(g, hx - 1, Math.round(hy - look.head), 'b'),
  // An opossum's bare round ears, dark.
  'dark-round': (g, { hx, hy }, look) => {
    const y = Math.round(hy - look.head);
    ellipse(g, hx + 1.5, y, 1, 1, 's');
    ellipse(g, hx - 1, y - 0.5, 1.5, 1.5, 'o');
  },
  none: () => {},
};

/** Round ears with pink insides: the far one peeks out in front of the near one. */
function roundEars(g: Grid, x: number, y: number, r: number): void {
  ellipse(g, x + 2.5, y - r + 1.5, r - 0.5, r - 0.5, 's');
  ellipse(g, x, y - r + 1, r, r, 'b');
  const [ix, iy] = [Math.round(x), Math.round(y - r + 1)];
  if (r >= 2) rect(g, ix - 1, iy - 1, ix, iy, 'a');
  else set(g, ix, iy, 'a');
}

export const drawEars: Part = (g, f, look) => EARS[look.ears](g, f, look);
