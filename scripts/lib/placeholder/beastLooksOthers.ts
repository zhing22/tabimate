// The other bigger mammals (beastLooks.ts): the giant anteater's long snout,
// great tail and black-and-white shoulder stripe, the aardvark's long ears,
// pink pig's snout and arched back, the sloth's pale face with its dark eye
// stripe and smile, its long claws, the walrus's tusks and whiskers, the
// sea lion's sleek neck and little ears.
import type { BeastLook, Mark } from './beastLooks.ts';
import { skirt } from './beastMarks.ts';
import { ellipse, line, rect, set } from './grid.ts';

/** Whisker dots on a pale muzzle. */
const whiskers: Mark = (g, { tip, hy }) => {
  set(g, tip - 2, hy + 1, 's');
  set(g, tip - 1, hy + 2, 's');
};

export const OTHER_BEAST_LOOKS = {
  anteater: {
    body: [5, 3.5],
    legs: 3,
    head: 2.5,
    snout: 4.5,
    snoutHigh: 0.8,
    muzzle: 'b',
    headShift: [0, 1],
    ears: 'none',
    tail: 'brush',
    belly: false,
    socks: ['h', 2],
    // The black band from the chest up over the shoulder, edged in white.
    marks: [
      (g, { bx, by, rx, ry }) => {
        line(g, bx + rx - 1, by + 1, bx - 1, by - ry, 'h');
        line(g, bx + rx - 1, by + 2, bx - 1, by - ry + 1, 'o');
        line(g, bx + rx - 1, by + 3, bx - 1, by - ry + 2, 'o');
      },
    ],
  },
  aardvark: {
    body: [5.5, 3.5],
    legs: 3,
    head: 2.5,
    snout: 3.5,
    snoutHigh: 1,
    muzzle: 'b',
    nose: 'a',
    noseY: 1,
    headShift: [0, 3],
    ears: 'long',
    tail: 'thick',
    belly: false,
  },
  sloth: {
    body: [6, 3],
    legs: 3,
    head: 3.5,
    snout: 0,
    nose: 'o',
    noseY: 1,
    headShift: [0, 1],
    ears: 'none',
    tail: 'none',
    belly: false,
    marks: [skirt('s', 1)],
    face: [
      (g, { hx, hy }) => {
        ellipse(g, hx + 0.5, hy + 0.5, 3, 2.6, 'h'); // the pale face...
        rect(g, hx - 2, hy, hx - 1, hy, 'o'); // ...its dark mask back from the eye
        set(g, hx + 2, hy + 2, 'o'); // and a smile
        rect(g, hx - 1, hy + 3, hx + 1, hy + 3, 's'); // the brown throat
      },
    ],
    // Long pale claws on the front feet.
    top: [(g, f) => set(g, Math.round(f.bx + f.rx - 1) + 2, f.ground, 'h')],
  },
  walrus: {
    stance: 'flipper',
    body: [5.5, 4],
    legs: 0,
    head: 4,
    snout: 2,
    snoutHigh: 1.5,
    noseY: 0,
    ears: 'none',
    tail: 'none',
    belly: false,
    face: [whiskers],
    // Long white tusks hanging from the moustache.
    top: [(g, { tip, hy }) => rect(g, tip - 2, hy + 3, tip - 2, hy + 6, 'h')],
  },
  'sea-lion': {
    stance: 'flipper',
    body: [5.5, 3],
    legs: 0,
    neck: 4,
    neckWidth: 2,
    head: 3,
    snout: 1.5,
    muzzle: 'b',
    noseY: 0,
    ears: 'none',
    tail: 'none',
    face: [whiskers, (g, { hx, hy }) => set(g, hx - 2, hy - 1, 's')], // and its little ear
  },
} as const satisfies Record<string, BeastLook>;
