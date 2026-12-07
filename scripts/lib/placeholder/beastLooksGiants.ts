// The heavyweights (beastLooks.ts): camels (`camel` is the dromedary's one
// hump, the Bactrian has two and a shaggy neck); rhinos (`rhino` is the
// white rhino's square lip, low head and neck hump; the black rhino's hooked
// lip and two long horns, the Indian's one horn and armour folds studded
// with bumps, the Sumatran's hairy coat and two small horns, the Javan's
// one small horn and folds); the hippo's barrel, wide muzzle and pink
// cheeks; and the tapirs (beastLooksTapirs.ts).
import type { BeastLook, Mark } from './beastLooks.ts';
import { paint, spots } from './beastMarks.ts';
import { humpAt, neckMane, noseHorns } from './beastMarksBig.ts';
import { ellipse, line, set } from './grid.ts';
import { TAPIR_LOOKS } from './beastLooksTapirs.ts';

const CAMEL = {
  legWidth: 1,
  legs: 6,
  neck: 3,
  head: 2.5,
  snout: 2,
  muzzle: 'b',
  nose: 'o',
  ears: 'round',
  tail: 'tuft',
} as const;

const RHINO = {
  body: [5.5, 3.5],
  legs: 3,
  head: 3.5,
  snout: 2,
  snoutHigh: 1.5,
  muzzle: 'b',
  nose: 'o',
  noseY: 1,
  headShift: [1, 2],
  ears: 'pointy',
  tail: 'tuft',
  belly: false,
} as const;

/** Folds of armour at the shoulder and the hip. */
const folds: Mark = (g, { bx, by, rx, ry }) => {
  for (const x of [Math.round(bx + rx - 3), Math.round(bx - rx + 3)])
    for (let y = Math.round(by - ry); y <= by + ry; y++) paint(g, x, y, 's', ['b']);
};

export const GIANT_LOOKS = {
  camel: { ...CAMEL, body: [5.5, 3], marks: [humpAt(0.5, 2.5, 3)] },
  'bactrian-camel': {
    ...CAMEL,
    body: [5.5, 3],
    marks: [humpAt(0.3, 1.5, 3), humpAt(0.75, 1.5, 3)],
    face: [neckMane('s')], // its shaggy neck
  },
  rhino: { ...RHINO, marks: [humpAt(0.9, 2, 2)], top: [noseHorns(4, 2)] },
  'black-rhino': {
    ...RHINO,
    body: [5.5, 3.5],
    headShift: [1, 1],
    snoutHigh: 1,
    face: [(g, { tip, hy }) => set(g, tip + 1, Math.round(hy + 1), 'b')], // the hooked lip
    top: [noseHorns(4, 3)],
  },
  'indian-rhinoceros': {
    ...RHINO,
    marks: [folds, spots('h', 6)],
    top: [noseHorns(3, 0)],
  },
  'sumatran-rhinoceros': {
    ...RHINO,
    body: [5.5, 3],
    marks: [spots('s', 3)], // a coat of hair
    top: [noseHorns(2, 1)],
  },
  'javan-rhinoceros': { ...RHINO, marks: [folds], top: [noseHorns(2, 0)] },
  hippo: {
    body: [6, 4],
    legs: 2,
    head: 4,
    snout: 2,
    snoutHigh: 2,
    muzzle: 'b',
    nose: 'o',
    headShift: [0, 1],
    ears: 'round',
    tail: 'stub',
    face: [
      (g, { hx, hy }) => ellipse(g, hx + 1, hy + 2, 1.5, 1, 'a'), // pink cheeks
      (g, { tip, hy }) => line(g, tip - 2, Math.round(hy - 1), tip - 1, Math.round(hy - 1), 'o'), // nostrils on top
    ],
  },
  ...TAPIR_LOOKS,
} as const satisfies Record<string, BeastLook>;
