// Heavy hoofed animals (beastLooks.ts): the bison's great dark hump and
// beard, the yak's shaggy skirt and pale horns, the muskox's long coat, pale
// saddle and hooked horns, the wild boar's bristles and tusks, the warthog's
// tusks, white whiskers, warts and tail held up, the pygmy hippo's round body
// and pink cheeks.
import type { BeastLook, Mark } from './beastLooks.ts';
import { frontHalf, horns, hump, mane, saddle, skirt } from './beastMarks.ts';
import { ellipse, line, rect, set } from './grid.ts';

const BOVID = { head: 3, snout: 1.5, snoutHigh: 1.5, ears: 'side', belly: false } as const;

/** A beard hanging under the chin. */
const beard: Mark = (g, { hx, hy, r }) => {
  rect(g, hx - 1, hy + r - 1, hx + 1, hy + r + 1, 's');
  set(g, hx, hy + r + 2, 's');
};

/** A boar's little tusks, curving up from the muzzle's side. */
const tusks: Mark = (g, { tip, hy }) => rect(g, tip - 2, hy, tip - 2, hy + 1, 'h');

export const HOOFED_LOOKS = {
  bison: {
    ...BOVID,
    head: 4,
    snout: 1,
    body: [5.5, 3.5],
    legs: 3,
    headShift: [1, 3],
    tail: 'tuft',
    marks: [hump('b', 4, 3), frontHalf('h', 0), frontHalf('b', 0.45)],
    face: [beard],
    top: [
      horns('o', [
        [2, 0],
        [1, -1],
        [2, -2],
      ]),
    ],
  },
  yak: {
    ...BOVID,
    head: 3.5,
    body: [5.5, 3.5],
    legs: 4,
    headShift: [1, 3],
    muzzle: 'h',
    tail: 'fluffy',
    marks: [hump('b', 3, 2), skirt('b', 3)],
    top: [
      horns('h', [
        [0, 0],
        [-2, -1],
        [-2, -3],
        [-1, -4],
      ]),
    ],
  },
  muskox: {
    ...BOVID,
    body: [6, 3.5],
    legs: 4,
    head: 3.5,
    headShift: [1, 2],
    muzzle: 'h',
    tail: 'none',
    ears: 'none',
    socks: ['h', 1],
    marks: [skirt('b', 3), saddle('h')],
    // The pale boss across the brow, its horns sweeping down past the cheek
    // and hooking up and out.
    top: [
      horns('h', [
        [0, -1],
        [2, -1],
        [1, 0],
        [-1, 0],
        [-2, 1],
        [-2, 3],
        [-1, 4],
        [0, 3],
      ]),
    ],
  },
  'wild-boar': {
    ...BOVID,
    body: [5.5, 3.5],
    legs: 3,
    headShift: [1, 2],
    snout: 3,
    snoutHigh: 1,
    muzzle: 'b',
    noseY: 1,
    ears: 'pointy',
    tail: 'tuft',
    marks: [mane('s', 0.2)],
    face: [tusks],
  },
  warthog: {
    ...BOVID,
    body: [6, 3],
    legs: 4,
    headShift: [1, 2],
    head: 3.5,
    snout: 2.5,
    snoutHigh: 1.5,
    muzzle: 'b',
    noseY: 1,
    ears: 'pointy',
    tail: 'none',
    marks: [mane('o', 0, false)],
    face: [
      // Pale whiskery cheeks, warts on the face.
      (g, { hx, hy }) => rect(g, hx - 1, hy + 2, hx + 1, hy + 3, 'h'),
      (g, { hx, hy }) => set(g, hx + 2, hy, 's'),
      (g, { tip, hy }) => set(g, tip - 1, hy - 1, 's'),
    ],
    // Big tusks curving up and out from the snout.
    top: [
      (g, { tip, hy }) => {
        line(g, tip - 3, hy + 2, tip - 2, hy - 1, 'h');
        set(g, tip - 3, hy - 2, 'h');
      },
      (g, f) => line(g, f.bx - f.rx + 1, f.by - f.ry, f.bx - f.rx, f.by - f.ry - 4, 'b'),
    ],
  },
  'pygmy-hippo': {
    ...BOVID,
    body: [6.5, 4],
    legs: 2,
    head: 3.5,
    snout: 2,
    snoutHigh: 1.5,
    muzzle: 'b',
    noseY: -0,
    ears: 'round',
    tail: 'stub',
    face: [(g, { hx, hy }) => ellipse(g, hx + 1, hy + 2, 1.5, 0.8, 'a')], // pink cheeks
    marks: [(g, f) => line(g, f.bx - 3, f.by - f.ry + 1, f.bx + 2, f.by - f.ry + 1, 'h')], // a sheen
  },
} as const satisfies Record<string, BeastLook>;
