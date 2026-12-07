// Small mammals' ears and tails (critter.ts), registries by kind
// (critterLooks.ts): a mouse's big pink-lined ears, a squirrel's tufts, a
// raccoon's ringed tail, a beaver's paddle...
import type { CritterLook, EarKind, TailKind } from './critterLooks.ts';
import { ellipse, get, line, rect, set, swing, type Grid, type Key } from './grid.ts';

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

type Part = (g: Grid, f: Frame, look: CritterLook) => void;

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

/** A tail as a run of dots from the rump backwards: x and y offsets, and its key. */
function dots(g: Grid, f: Frame, steps: readonly [number, number][], key: (i: number) => Key) {
  const x0 = Math.round(f.bx - f.rx + 1);
  const y0 = Math.round(f.by);
  steps.forEach(([dx, dy], i) => set(g, x0 - dx, y0 + dy, key(i)));
}

const wag = (f: Frame) => swing(f.phase);

const TAILS: Readonly<Record<TailKind, Part>> = {
  // A mouse's long pink tail, curving down and up, swaying.
  thin: (g, f) =>
    dots(
      g,
      f,
      [
        [1, 0],
        [2, 1],
        [3, 1],
        [4, 2],
        [5, 2 + wag(f)],
        [6, 2 + wag(f)],
        [7, 1 + wag(f)],
      ],
      () => 'a',
    ),
  scaly: (g, f) => {
    const steps: [number, number][] = [
      [1, 0],
      [2, 1],
      [3, 1],
      [4, 2],
      [5, 2],
      [6, 3 + wag(f)],
      [7, 2 + wag(f)],
    ];
    dots(g, f, steps, () => 'a');
    dots(
      g,
      f,
      steps.slice(0, 4).map(([x, y]) => [x, y + 1]),
      () => 'a',
    ); // thick at the base
  },
  // A squirrel's plume curling up over its back, with a pale frosted edge.
  bushy: (g, { bx, by, rx, ry, phase }) => {
    const x = Math.round(bx - rx - 1.5) - (phase % 2);
    ellipse(g, x + 1, by, 1.5, 1.5, 'b'); // from the rump
    ellipse(g, x, by - ry - 1, 2, 3.5, 'b'); // up behind the back
    ellipse(g, x + 1.5, by - ry - 5, 2, 1.5, 'b'); // curling over at the top
    for (let y = Math.round(by - ry - 4); y <= by - 1; y++)
      if (get(g, x - 3, y) === '.') set(g, x - 2, y, 'h');
  },
  flat: (g, { bx, by, rx }) => ellipse(g, bx - rx - 3, by, 3.5, 1.5, 'b'),
  fluffy: (g, { bx, by, rx, ry, phase }) =>
    ellipse(g, bx - rx - 0.5 + (phase % 2), by - ry, 2, 2.5, 'b'),
  paddle: (g, { bx, by, rx, ry }) => {
    const [cx, cy] = [Math.round(bx - rx - 2), Math.round(by + ry - 1)];
    ellipse(g, cx, cy, 3, 1, 's');
    for (let x = cx - 2; x <= cx + 2; x += 2) set(g, x, cy, 'o'); // its scaly crosshatch
  },
  ringed: (g, f, look) => {
    for (let i = 0; i < 6; i++) {
      const k: Key = Math.floor(i / 2) % 2 === 1 ? (look.rings ?? 's') : 'b';
      ellipse(g, f.bx - f.rx - i + 0.5, f.by - 1 + i * 0.5 + (i > 4 ? wag(f) : 0), 1.5, 1.5, k);
    }
  },
  scaled: (g, f) => {
    for (let i = 0; i < 7; i++)
      ellipse(
        g,
        f.bx - f.rx - i,
        f.by + i * 0.55,
        1.8 - i * 0.18,
        1.5 - i * 0.12,
        i % 2 ? 's' : 'b',
      );
  },
  banded: (g, f) =>
    dots(
      g,
      f,
      [
        [1, 1],
        [2, 1],
        [3, 2],
        [4, 2],
        [5, 3],
        [6, 3],
        [7, 4],
      ],
      (i) => (i % 2 ? 'o' : 's'),
    ),
  'dark-tip': (g, f) => {
    const steps: [number, number][] = [
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 4],
      [5, 4],
    ];
    dots(g, f, steps, (i) => (i >= steps.length - 2 ? 'o' : 'b'));
  },
  long: (g, f) =>
    dots(
      g,
      f,
      [
        [1, 0],
        [2, 0],
        [3, 0],
        [4, 1],
        [5, 1],
        [6, 1 + wag(f)],
        [7, 0 + wag(f)],
      ],
      (i) => (i > 4 ? 'o' : 'b'),
    ),
  stub: (g, f) =>
    dots(
      g,
      f,
      [
        [1, 0],
        [2, 0],
      ],
      () => 'b',
    ),
  none: () => {},
};

export const drawTail: Part = (g, f, look) => TAILS[look.tail](g, f, look);
