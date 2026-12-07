// Long-legged browsers and grazers (beastLooks.ts): the llama's banana ears
// and patches, the alpaca's fluffy topknot, the vicuna's white bib, the
// pronghorn's black prongs, white rump and throat bands, the okapi's
// striped legs and pale face.
import type { BeastLook, Mark } from './beastLooks.ts';
import { eachFur, horns, paint } from './beastMarks.ts';
import { ellipse, rect, set } from './grid.ts';

const CAMELID = { legWidth: 1, head: 3, snout: 1.5, nose: 'o', ears: 'banana' } as const;

/** Pale bands across a long neck (a pronghorn's throat). */
const throatBands: Mark = (g, { bx, rx, hx, hy }) => {
  for (const t of [0.35, 0.7]) {
    const x = Math.round(bx + rx - 1 + (hx - bx - rx) * t);
    for (let y = hy + 2; y <= hy + 6; y++) paint(g, x, y, 'h', ['b']);
  }
};

/** An okapi's rump and legs: dark and white stripes across. */
const okapiStripes: Mark = (g, f) => {
  eachFur(g, f, (x, y) => (x < f.bx - 1 && y > f.by - 1 ? (y % 2 ? 'h' : 'o') : null));
  for (let y = Math.round(f.by + f.ry); y < f.ground; y++)
    for (let x = 1; x < g.size - 1; x++) paint(g, x, y, y % 2 ? 'h' : 's', ['b']);
};

export const BROWSER_LOOKS = {
  llama: {
    ...CAMELID,
    body: [5, 3],
    legs: 5,
    neck: 4,
    tail: 'fluffy',
    marks: [(g, f) => eachFur(g, f, (x, y) => (x < f.bx && y < f.by + 1 ? 's' : null))],
  },
  alpaca: {
    ...CAMELID,
    body: [5.5, 3.5],
    legs: 4,
    neck: 4,
    neckWidth: 2,
    ears: 'pointy',
    tail: 'fluffy',
    // Its fluffy topknot, a pom-pom over the forehead.
    face: [
      (g, { hx, hy, r }) => {
        ellipse(g, hx - 0.5, hy - r, 2.5, 1.5, 'b');
        set(g, hx - 1, hy - r, 'h');
        set(g, hx + 1, hy - r + 1, 'h');
      },
    ],
  },
  vicuna: {
    ...CAMELID,
    body: [5, 2.5],
    legs: 6,
    neck: 4,
    ears: 'pointy',
    tail: 'stub',
    // Its white bib of long hair at the base of the neck.
    marks: [(g, { bx, by, rx, ry }) => rect(g, bx + rx - 1, by - ry + 1, bx + rx, by + ry, 'h')],
  },
  pronghorn: {
    ...CAMELID,
    body: [5.5, 3],
    legs: 6,
    neck: 3,
    ears: 'pointy',
    tail: 'stub',
    marks: [(g, f) => ellipse(g, f.bx - f.rx + 1.5, f.by, 1.5, 2, 'h'), throatBands], // white rump
    face: [(g, { hx, hy }) => set(g, hx + 1, hy + 1, 'o')], // the black cheek patch
    top: [
      horns('o', [
        [1, 0],
        [1, -4],
        [0, -5],
      ]),
      horns('o', [
        [1, -2],
        [2, -2],
      ]),
    ],
  },
  okapi: {
    ...CAMELID,
    legWidth: 2,
    body: [5, 3],
    legs: 5,
    neck: 4,
    head: 3,
    snout: 2,
    muzzle: 'h',
    ears: 'round',
    tail: 'tuft',
    belly: false,
    marks: [okapiStripes],
    face: [(g, { hx, hy }) => ellipse(g, hx + 1, hy + 1, 2, 1.5, 'h')], // its pale cheeks
  },
} as const satisfies Record<string, BeastLook>;
