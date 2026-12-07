// Antelopes (beastLooks.ts), slim-legged: `antelope`, the plain one for
// every antelope without a look of its own, with short curved horns; the
// springbok's dark flank band, white face and lyre horns; the impala's
// two-tone coat and long lyre horns; the wildebeest's dark mane, beard,
// sloping back and cow horns; the kudu's thin white stripes, big ears and
// spiral horns; the gemsbok's black-and-white face and long straight horns;
// the saiga's bulbous drooping nose; the sable's black coat, white face
// stripes and scimitar horns; the addax's pale coat and twisted horns.
import type { BeastLook, Mark } from './beastLooks.ts';
import { eachFur, horns, hump } from './beastMarks.ts';
import { flankStripe, neckMane, thinStripes } from './beastMarksBig.ts';
import { line, rect } from './grid.ts';

const ANTELOPE = {
  legWidth: 1,
  legs: 5,
  neck: 2,
  head: 3,
  snout: 1.5,
  muzzle: 'b',
  nose: 'o',
  ears: 'pointy',
  tail: 'stub',
} as const;

/** A dark stripe from the eye down to the mouth. */
const eyeStripe: Mark = (g, { hx, hy, tip }) =>
  line(g, hx + 1, Math.round(hy), tip - 1, Math.round(hy + 1), 'o');

export const ANTELOPE_LOOKS = {
  antelope: {
    ...ANTELOPE,
    body: [5, 2.5],
    top: [horns('o', '0,0 -1,-2 -1,-3')],
  },
  springbok: {
    ...ANTELOPE,
    body: [5, 2.5],
    marks: [flankStripe('o', 0.5)],
    face: [
      (g, { hx, hy, tip }) => rect(g, hx, Math.round(hy + 1), tip - 1, Math.round(hy + 1), 'h'),
      eyeStripe,
    ],
    top: [horns('o', '0,0 -1,-2 0,-4')],
  },
  impala: {
    ...ANTELOPE,
    body: [5, 2.5],
    marks: [(g, f) => eachFur(g, f, (_x, y) => (y > f.by - 1 ? 's' : null))], // paler flanks
    top: [horns('o', '0,0 -2,-2 -1,-4 -2,-5')],
  },
  wildebeest: {
    ...ANTELOPE,
    legWidth: 2,
    body: [5, 3.5],
    legs: 5,
    head: 3.5,
    snout: 2,
    snoutHigh: 1.5,
    headShift: [1, 2],
    tail: 'tuft',
    marks: [hump('b', 3, 2), thinStripes('s', 2)],
    face: [
      neckMane('o'),
      (g, { hx, hy, r }) => rect(g, hx - 1, Math.round(hy + r), hx, Math.round(hy + r + 2), 'o'), // the beard
    ],
    top: [horns('o', '2,0 -1,0 -2,-1 -1,-2')],
  },
  'greater-kudu': {
    ...ANTELOPE,
    body: [5, 3],
    ears: 'huge',
    marks: [thinStripes('h', 2)],
    top: [horns('s', '0,0 -2,-1 0,-2 -2,-3 0,-4 -1,-5')],
  },
  gemsbok: {
    ...ANTELOPE,
    body: [5, 3],
    socks: ['h', 2],
    marks: [flankStripe('o', 0.5)],
    face: [
      (g, { hx, hy, tip }) => {
        rect(g, hx - 1, Math.round(hy - 1), tip - 1, Math.round(hy + 2), 'h'); // the white face...
        line(g, hx - 1, Math.round(hy + 1), tip - 1, Math.round(hy + 2), 'o'); // ...its black stripe
      },
    ],
    top: [horns('o', '0,0 -4,-5')],
  },
  'saiga-antelope': {
    ...ANTELOPE,
    body: [5, 3],
    legs: 4,
    snout: 2.5,
    snoutHigh: 1.5,
    face: [(g, { tip, hy }) => rect(g, tip, Math.round(hy + 1), tip, Math.round(hy + 2), 'b')], // the drooping nose
    top: [horns('h', '0,0 0,-3')],
  },
  'sable-antelope': {
    ...ANTELOPE,
    body: [5, 3],
    face: [
      (g, { hx, hy, tip }) => line(g, hx + 1, Math.round(hy + 1), tip - 1, Math.round(hy + 2), 'h'),
    ],
    top: [horns('s', '0,0 -1,-3 -3,-5 -5,-5')],
  },
  addax: {
    ...ANTELOPE,
    body: [5, 3],
    face: [
      (g, { hx, hy, r }) =>
        rect(g, hx - 1, Math.round(hy - r + 1), hx, Math.round(hy - r + 1), 's'),
    ], // the brown tuft
    top: [horns('s', '0,0 -1,-1 -1,-2 -2,-3 -2,-4 -3,-5')],
  },
} as const satisfies Record<string, BeastLook>;
