// True seals (beastLooks.ts), propped on their front flippers, round-headed
// with whiskers: `seal` is the harbour seal's dappled grey (and the seal
// group's); the grey seal's long Roman nose and blotches, the leopard
// seal's big head and spotted coat, the Weddell seal's dark coat with
// silver blotches, the harp seal's dark face and harp-shaped saddle, the
// elephant seal's bulk and drooping trunk, the monk seal's plain coat.
import type { BeastLook, Mark } from './beastLooks.ts';
import { eachFur, topOf } from './beastMarks.ts';
import { rect, set } from './grid.ts';

/** Whisker dots on the muzzle. */
const whiskers: Mark = (g, { tip, hy }) => {
  set(g, tip - 1, hy + 1, 'h');
  set(g, tip - 2, hy + 2, 'h');
};

/** Dapples or blotches over the coat, `every` px apart. */
const dapples =
  (k: 'h' | 's' | 'o', every: number): Mark =>
  (g, f) =>
    eachFur(g, f, (x, y) => ((x * 2 + y * 3) % every === 0 ? k : null));

const SEAL = {
  stance: 'flipper',
  body: [5.5, 3],
  legs: 0,
  neck: 1,
  neckWidth: 2,
  head: 3,
  snout: 1,
  muzzle: 'b',
  ears: 'none',
  tail: 'none',
  face: [whiskers],
} as const;

export const SEAL_LOOKS = {
  seal: { ...SEAL, marks: [dapples('s', 5)] },
  'grey-seal': { ...SEAL, snout: 2, marks: [dapples('s', 4)] },
  'leopard-seal': {
    ...SEAL,
    body: [5.5, 2.5],
    neck: 2,
    head: 3.5,
    snout: 2,
    marks: [dapples('o', 6)],
  },
  'weddell-seal': { ...SEAL, head: 2.5, marks: [dapples('h', 4)] },
  // A dark saddle shaped like a harp over the back, a dark face.
  'harp-seal': {
    ...SEAL,
    marks: [
      (g, f) => {
        for (let x = Math.round(f.bx - f.rx + 2); x <= f.bx + 1; x++)
          set(g, x, topOf(g, x, 2) + 1, 'o');
        eachFur(g, f, (x, y) => (x === Math.round(f.bx + 1) && y < f.by ? 'o' : null));
      },
    ],
    face: [whiskers, (g, { tip, hy }) => rect(g, tip - 1, hy, tip, hy + 1, 'o')],
  },
  // Huge, with a trunk of a nose drooping over its mouth.
  'southern-elephant-seal': {
    ...SEAL,
    body: [5.5, 3.5],
    neck: 2,
    head: 3.5,
    snout: 2,
    face: [whiskers, (g, { tip, hy }) => rect(g, tip, hy, tip, hy + 2, 'b')],
  },
  'hawaiian-monk-seal': SEAL,
} as const satisfies Record<string, BeastLook>;
