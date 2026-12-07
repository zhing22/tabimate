// Cats, dogs and their kind (beastLooks.ts): the cougar's plain coat and dark
// tail tip, the lynx's tufts, ruff and bob tail, the serval's huge ears,
// long legs and spots, the caracal's long black tufts and tear lines, the
// ocelot's rosettes, the sand cat's wide ears and big head; the dingo's
// white socks, the wild dog's patches and round ears, the hyena's sloping
// spotted back, the thylacine's stripes and stiff tail. And `mammal`, the
// plain one for every mammal without a look of its own.
import type { BeastFrame, BeastLook, Mark } from './beastLooks.ts';
import { backStripes, eachFur, hump, mane, rosettes, spots } from './beastMarks.ts';
import { line, rect, set, type Grid } from './grid.ts';

const CAT = {
  head: 4,
  snout: 0,
  nose: 'a',
  noseY: 1,
  ears: 'cat',
  legs: 4,
  face: [catMuzzle],
} as const;
const DOG = { head: 3.5, snout: 2, muzzle: 'b', nose: 'o', ears: 'pointy', legs: 4 } as const;

/** A cat's flat face: a pale muzzle inside the round head, under the nose. */
function catMuzzle(g: Grid, { tip, hy }: BeastFrame): void {
  rect(g, tip - 2, hy + 1, tip - 1, hy + 2, 'h');
  set(g, tip - 3, hy + 2, 'h');
}

/** A pale chin and throat under the muzzle. */
const chin: Mark = (g, { tip, hy }) => rect(g, tip - 2, hy + 2, tip - 1, hy + 2, 'h');

/** Black tear lines from the eye down to the muzzle. */
const tearLine: Mark = (g, { hx, hy }) => line(g, hx + 1, hy + 1, hx + 2, hy + 2, 'o');

/** A lynx's ruff: pale fringes hanging off the cheeks. */
const ruff: Mark = (g, { hx, hy, r }) => {
  const y = Math.round(hy + r * 0.9);
  rect(g, hx - 2, y, hx, y, 'h');
  set(g, hx - 2, y + 1, 'h');
  set(g, hx, y + 1, 'h');
};

/** A wild dog's blotches of black, tan and white. */
const patches: Mark = (g, f) =>
  eachFur(g, f, (x, y) => {
    const cell = (Math.floor(x / 3) * 5 + Math.floor(y / 2) * 3) % 4;
    return cell === 0 ? 'o' : cell === 2 ? 'h' : null;
  });

export const CARNIVORE_LOOKS = {
  // The plain look: a cute round-eared animal for any mammal without its own.
  mammal: { ...CAT, body: [5, 3], ears: 'round', nose: 'o', tail: 'bushy' },
  cougar: {
    ...CAT,
    body: [5.5, 3],
    legs: 5,
    tail: 'dark-tip',
    face: [catMuzzle, (g, { tip, hy }) => set(g, tip - 3, hy + 1, 'o')], // the dark whisker patch
  },
  lynx: {
    ...CAT,
    body: [5, 3],
    legs: 5,
    ears: 'tuft',
    tail: 'bob',
    marks: [spots('s', 5)],
    face: [catMuzzle, ruff],
  },
  serval: {
    ...CAT,
    body: [4.5, 2.5],
    legs: 6,
    neck: 2,
    head: 3.5,
    ears: 'huge',
    tail: 'ringed',
    marks: [spots('o', 4, 1)],
  },
  caracal: {
    ...CAT,
    body: [5, 3],
    legs: 5,
    ears: 'tuft',
    tail: 'cat',
    face: [catMuzzle, tearLine],
    // Its tufts are longer than a lynx's.
    top: [(g, { hx, hy, r }) => set(g, Math.round(hx - 2), Math.round(hy - r * 0.9 - 4), 'o')],
  },
  ocelot: {
    ...CAT,
    body: [5.5, 3],
    ears: 'round',
    tail: 'ringed',
    marks: [rosettes],
    face: [catMuzzle, (g, { hx, hy }) => line(g, hx - 2, hy + 1, hx - 1, hy + 2, 'o')], // cheek stripe
  },
  'sand-cat': {
    ...CAT,
    body: [4, 2.5],
    legs: 3,
    head: 4.5,
    ears: 'wide',
    tail: 'ringed',
    marks: [backStripes('s', 0.1, 0.4, 2)],
  },
  dingo: {
    ...DOG,
    body: [5.5, 3],
    tail: 'bushy',
    socks: ['h', 2],
    face: [chin],
  },
  'wild-dog': {
    ...DOG,
    body: [5, 3],
    legs: 5,
    muzzle: 'o',
    ears: 'huge',
    earInside: 's',
    tail: 'bushy',
    belly: false,
    marks: [patches],
  },
  // A sloping back, high at the shoulders, a bristly mane and dark spots.
  hyena: {
    ...DOG,
    body: [5, 3],
    snout: 1.5,
    muzzle: 'o',
    ears: 'round',
    tail: 'tuft',
    marks: [hump('b', 3, 2), spots('s', 4), mane('s', 0.5)],
  },
  thylacine: {
    ...DOG,
    body: [5.5, 2.5],
    ears: 'round',
    tail: 'stiff',
    marks: [backStripes('o', 0.05, 0.55, 3)],
    face: [chin],
  },
} as const satisfies Record<string, BeastLook>;
