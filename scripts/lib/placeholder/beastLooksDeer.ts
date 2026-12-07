// Deer (beastLooks.ts), slim-legged with pale antlers: `deer` is the red
// deer's, its antlers branching high; the moose's broad palmate antlers,
// drooping nose, dewlap, shoulder hump and pale legs; the reindeer's sweeping
// antlers and white neck; the white-tailed deer's forward-curving antlers
// and white flag of a tail; the roe deer's little antlers, white rump and
// chin; the fallow deer's spots and flat antlers; the chital's rows of white
// spots and three-tined antlers.
import type { BeastLook } from './beastLooks.ts';
import { horns, hump, spots } from './beastMarks.ts';
import { chin } from './beastFaces.ts';
import { ellipse, rect } from './grid.ts';

const DEER = {
  legWidth: 1,
  legs: 5,
  neck: 3,
  head: 3,
  snout: 1.5,
  muzzle: 'b',
  nose: 'o',
  ears: 'pointy',
  tail: 'stub',
} as const;

export const DEER_LOOKS = {
  deer: {
    ...DEER,
    body: [5, 2.5],
    top: [horns('h', '0,0 -1,-2 -2,-4 -3,-5'), horns('h', '-1,-2 1,-3'), horns('h', '-2,-4 -1,-5')],
  },
  moose: {
    ...DEER,
    legWidth: 2,
    body: [5.5, 3.5],
    legs: 5,
    neck: 1,
    head: 3.5,
    snout: 2.5,
    snoutHigh: 1.5,
    headShift: [1, 2],
    socks: ['h', 3],
    belly: false,
    marks: [hump('b', 3, 2)],
    face: [
      (g, { hx, hy, r }) => rect(g, hx - 1, Math.round(hy + r), hx, Math.round(hy + r + 2), 'b'),
    ], // the dewlap
    // Broad flat antlers, spreading sideways.
    top: [
      (g, { hx, hy, r }) => {
        const [x, y] = [Math.round(hx - 1), Math.round(hy - r)];
        rect(g, x - 4, y - 2, x, y - 1, 'h');
        for (let dx = -4; dx <= 0; dx += 2) rect(g, x + dx, y - 3, x + dx, y - 3, 'h');
      },
    ],
  },
  reindeer: {
    ...DEER,
    legWidth: 2,
    body: [5.5, 3],
    legs: 4,
    marks: [(g, { bx, by, rx, ry }) => ellipse(g, bx + rx - 1, by - ry + 1, 2, 2, 'h')], // the white neck
    top: [
      horns('h', '0,0 -2,-2 -3,-4 -2,-5'),
      horns('h', '0,0 1,-1'), // the brow tine
      horns('h', '-3,-4 -5,-5'),
    ],
  },
  'white-tailed-deer': {
    ...DEER,
    body: [5, 2.5],
    tail: 'flag',
    face: [chin],
    top: [horns('h', '0,0 -1,-2 0,-4 2,-4'), horns('h', '-1,-2 -1,-3')],
  },
  'roe-deer': {
    ...DEER,
    body: [4.5, 2.5],
    legs: 5,
    marks: [(g, { bx, by, rx }) => ellipse(g, bx - rx + 1.5, by - 0.5, 1, 1.5, 'h')], // the white rump
    face: [chin],
    top: [horns('h', '0,0 0,-3'), horns('h', '0,-2 1,-3')],
  },
  'fallow-deer': {
    ...DEER,
    body: [5, 2.5],
    marks: [spots('h', 5)],
    top: [horns('h', '0,0 -1,-2 -2,-3'), horns('h', '-1,-3 -3,-3')],
  },
  chital: {
    ...DEER,
    body: [5, 2.5],
    marks: [spots('h', 4, 1)],
    top: [horns('h', '0,0 -1,-3 0,-5'), horns('h', '-1,-2 1,-2')],
  },
} as const satisfies Record<string, BeastLook>;
