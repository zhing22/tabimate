// Small mammals' tails (critter.ts), a registry by kind (critterLooks.ts): a
// mouse's thin pink tail, a squirrel's plume, a beaver's paddle, a raccoon's
// rings, a pangolin's scales...
import type { TailKind } from './critterLooks.ts';
import type { Frame, Part } from './critterParts.ts';
import { ellipse, get, set, swing, type Grid, type Key } from './grid.ts';

type Steps = readonly (readonly [number, number])[];

/** A tail as a run of dots from the rump backwards: x and y offsets ("1,0 2,1"), and its key. */
function dots(g: Grid, f: Frame, path: Steps | string, key: (i: number) => Key) {
  const steps: Steps =
    typeof path === 'string'
      ? path.split(' ').map((p) => p.split(',').map(Number) as [number, number])
      : path;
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
  banded: (g, f) => dots(g, f, '1,1 2,1 3,2 4,2 5,3 6,3 7,4', (i) => (i % 2 ? 'o' : 's')),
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
  stub: (g, f) => dots(g, f, '1,0 2,0', () => 'b'),
  // An otter's tail: thick at the root, tapering to a point.
  otter: (g, f) => {
    dots(g, f, '1,0 2,1 3,1 4,2 5,2', () => 'b');
    dots(g, f, '1,1 2,2 3,2', () => 'b');
  },
  none: () => {},
};

export const drawTail: Part = (g, f, look) => TAILS[look.tail](g, f, look);
