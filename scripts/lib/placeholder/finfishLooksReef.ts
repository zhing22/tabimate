// Reef, pond and deep-sea fish (finfishLooks.ts): `fish`, the plain one for
// every fish without a look of its own; the clownfish's white bands edged in
// black, the lionfish's red stripes, long spines and fan of fins, the
// goldfish's round body and flowing double tail, the piranha's red belly,
// spangles and toothy underbite, the anglerfish's great toothy gape and
// glowing lure, the blobfish's droopy nose and frown.
import type { FinLook } from './finfishLooks.ts';
import { band, eachScale, spots, stripes } from './finfishMarks.ts';
import { ellipse, line, set } from './grid.ts';

export const REEF_FISH_LOOKS = {
  fish: { body: [5.5, 4], tail: 'fork', dorsal: 'small' },
  clownfish: {
    body: [5.5, 4],
    tail: 'round',
    dorsal: 'round',
    back: false,
    marks: [band(1.5, 2, 'h', 'o'), band(-2, 2, 'h', 'o'), band(-5, 1, 'h', 'o')],
  },
  lionfish: {
    body: [4.5, 3],
    tail: 'round',
    dorsal: 'spiky',
    back: false,
    belly: false,
    marks: [stripes('s', 3)],
    // Its great fan of striped side fins, spread wide.
    top: [
      (g, { cx, cy, wag }) => {
        for (const [dx, dy, i] of [
          [-4, 5, 0],
          [-3, 6, 1],
          [-1, 6, 0],
          [0, 5, 1],
        ] as const)
          line(g, cx + 1, cy + 1, cx + dx, cy + dy + Math.max(0, wag), i ? 's' : 'b');
      },
    ],
  },
  goldfish: { body: [4.5, 4], tail: 'fan', dorsal: 'small', finKey: 'h', back: false },
  piranha: {
    body: [5, 4.5],
    tail: 'fork',
    dorsal: 'small',
    mouth: 'teeth',
    belly: false,
    marks: [
      (g, f) => eachScale(g, f, (_x, y) => (y > f.cy + 0.5 ? 'a' : null)), // the red belly
      spots('h', 7, true), // silver spangles
    ],
  },
  anglerfish: {
    body: [5, 4.5],
    tail: 'round',
    dorsal: 'none',
    mouth: 'gape',
    back: false,
    belly: false,
    blush: false,
    eyeUp: 1,
    eyeBack: 1,
    // The lure arching from its head over the mouth, its bulb glowing.
    top: [
      (g, { cx, cy, ry, tip, wag }) => {
        const y = Math.round(cy - ry);
        line(g, cx, y, cx + 2, y - 3, 's');
        line(g, cx + 2, y - 3, tip - 1, y - 3 + Math.max(0, wag), 's');
        ellipse(g, tip, y - 2 + Math.max(0, wag), 1, 1, 'a');
      },
    ],
  },
  blobfish: {
    body: [5, 4],
    tail: 'round',
    dorsal: 'none',
    mouth: 'frown',
    back: false,
    belly: false,
    // A big soft nose drooping over its mouth.
    marks: [
      (g, { tip, cy }) => {
        ellipse(g, tip - 0.5, cy + 1, 1.5, 1.5, 'b');
        set(g, tip - 1, cy + 2, 's');
      },
    ],
  },
} as const satisfies Record<string, FinLook>;
