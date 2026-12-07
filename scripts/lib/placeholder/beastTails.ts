// Bigger mammals' tails (beast.ts), a registry by kind (beastLooks.ts): a
// cat's long curl, a cougar's dark tip, an ocelot's rings, a lynx's bob, a
// dog's brush, an anteater's great flag, a warthog's tail held up like an
// aerial...
import type { BeastFrame, BeastLook, BeastTail } from './beastLooks.ts';
import { ellipse, set, type Grid, type Key } from './grid.ts';

type Tail = (g: Grid, f: BeastFrame) => void;

type Steps = readonly (readonly [number, number])[];

/** "1,0 2,1" as offsets. */
const parse = (path: string): Steps =>
  path.split(' ').map((p) => p.split(',').map(Number) as [number, number]);

/** A tail as dots from the rump backwards: x and y offsets ("1,0 2,1"), and each dot's key. */
function dots(g: Grid, f: BeastFrame, path: Steps | string, key: (i: number) => Key) {
  const steps = typeof path === 'string' ? parse(path) : path;
  const x0 = Math.round(f.bx - f.rx + 1);
  const y0 = Math.round(f.by - 1);
  steps.forEach(([dx, dy], i) => set(g, x0 - dx, y0 + dy, key(i)));
}

/** A cat's tail: out from the rump and curling up, its tip swishing. */
const catPath = (f: BeastFrame): [number, number][] => [
  [1, 0],
  [2, 0],
  [3, -1],
  [3, -2],
  [4, -3],
  [4 + Math.max(0, f.s), -4],
];

/** A big brush from the rump, drooping, its tip in `tip`. */
function foxBrush(g: Grid, { bx, by, rx, s }: BeastFrame, tip: Key): void {
  const [x, y] = [bx - rx - 1, by + 1 + s * 0.5];
  ellipse(g, x, y, 2, 1.5, 'b');
  set(g, Math.round(x - 2), Math.round(y + 1), tip);
  set(g, Math.round(x - 1), Math.round(y + 1), tip);
}

const TAILS: Readonly<Record<BeastTail, Tail>> = {
  cat: (g, f) => dots(g, f, catPath(f), () => 'b'),
  'dark-tip': (g, f) => dots(g, f, catPath(f), (i) => (i >= 4 ? 'o' : 'b')),
  ringed: (g, f) => dots(g, f, catPath(f), (i) => (i % 2 === 1 || i === 5 ? 'o' : 'b')),
  // A lynx's short bob, black at the tip.
  bob: (g, f) => dots(g, f, '1,-1 2,-1 3,-2', (i) => (i === 2 ? 'o' : 'b')),
  // A dog's brush, hanging, its tip pale.
  bushy: (g, { bx, by, rx, s }) => {
    const [x, y] = [bx - rx - 1 + s * 0.5, by + 1.5];
    ellipse(g, x, y, 1.5, 2.5, 'b');
    set(g, x - 0.5, y + 3, 'h');
  },
  // An anteater's great flag of a tail, its long hair hanging below.
  brush: (g, { bx, by, rx, ry, s }) => {
    ellipse(g, bx - rx - 0.5, by - 0.5 + s * 0.5, 2.5, ry + 0.5, 's');
    ellipse(g, bx - rx, by - 1 + s * 0.5, 2, ry - 0.5, 'b');
  },
  tuft: (g, f) => dots(g, f, '1,0 2,1 2,2 2,3', (i) => (i === 3 ? 'o' : 'b')),
  // A thylacine's stiff tail, thick at the base and tapering, held straight out.
  stiff: (g, f) => {
    dots(g, f, '1,0 2,1 3,1 4,2', () => 'b');
    dots(g, f, '1,1 2,2 3,2', () => 'b');
  },
  fluffy: (g, { bx, by, rx, ry }) => ellipse(g, bx - rx, by - ry + 1, 1.2, 1.5, 'b'),
  // Thick and tapering to the ground (an aardvark's).
  thick: (g, f) => {
    dots(g, f, '1,1 2,2 3,3 4,4', () => 'b');
    dots(g, f, '1,2 2,3 3,4', () => 'b');
  },
  stub: (g, f) => dots(g, f, '1,-1', () => 'b'),
  // A fox's big brush sweeping out behind, its tip white, or black.
  fox: (g, f) => foxBrush(g, f, 'h'),
  'fox-dark': (g, f) => foxBrush(g, f, 'o'),
  // A snow leopard's long, thick tail, curling up at the end.
  plume: (g, f) => {
    const steps: [number, number][] = [
      [1, 0],
      [2, 1],
      [3, 1],
      [4, 0],
      [4, -1],
      [4 + Math.max(0, f.s), -2],
    ];
    dots(g, f, steps, () => 'b');
    dots(
      g,
      f,
      steps.map(([x, y]) => [x, y - 1]),
      () => 'b',
    );
  },
  // A white-tailed deer's tail raised like a flag, white beneath.
  flag: (g, f) => {
    dots(g, f, '1,-1 2,-2', () => 'h');
    dots(g, f, '1,-2 2,-3', () => 'b');
  },
  none: () => {},
};

export const drawBeastTail = (g: Grid, f: BeastFrame, look: BeastLook): void =>
  TAILS[look.tail](g, f);
