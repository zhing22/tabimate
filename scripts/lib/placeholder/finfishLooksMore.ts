// More swimmers (finfishLooks.ts): the Atlantic cod's speckles, pale side
// line, three back fins and chin barbel; the coelacanth's deep blue with
// white spots, fleshy lobed fins and the little extra lobe in its tail;
// the sea cows, chubby with a whiskery round muzzle and small flippers:
// `sirenian` is the dugong's fluked tail (and the sea cow group's), the
// manatees' round paddle tails (the Amazonian's pale chest patch), and
// Steller's sea cow's great bulk and bark-like skin.
import type { FinLook, FinMark } from './finfishLooks.ts';
import { eachScale, spots } from './finfishMarks.ts';
import { ellipse, rect, set } from './grid.ts';

/** A big whiskery round muzzle. */
const muzzle: FinMark = (g, { tip, cy }) => {
  ellipse(g, tip - 1, Math.round(cy + 1), 2, 2, 'b');
  for (const [dx, dy] of [
    [-1, 0],
    [0, 2],
    [-2, 2],
  ] as const)
    set(g, tip + dx, Math.round(cy + 1) + dy, 'h');
};

/** Wrinkles across the back. */
const wrinkles =
  (every: number): FinMark =>
  (g, f) =>
    eachScale(g, f, (x, y) =>
      x % every === 0 && y === Math.round(f.cy - 1) && x < f.tip - 4 ? 's' : null,
    );

const SEA_COW = {
  body: [6, 4],
  tail: 'paddle',
  dorsal: 'none',
  back: false,
  marks: [wrinkles(3), muzzle],
} as const;

export const MORE_FISH_LOOKS = {
  'atlantic-cod': {
    body: [7, 3],
    tail: 'fork',
    dorsal: 'double',
    marks: [
      spots('s', 5, true),
      (g, f) => eachScale(g, f, (x, y) => (y === Math.round(f.cy) && x < f.tip - 3 ? 'h' : null)),
    ],
    top: [
      (g, { tip, cy, ry }) =>
        rect(g, tip - 2, Math.round(cy + ry), tip - 2, Math.round(cy + ry + 1), 'o'),
    ], // the chin barbel
  },
  'west-indian-ocean-coelacanth': {
    body: [7, 3.5],
    tail: 'round',
    dorsal: 'round',
    back: false,
    marks: [spots('h', 6, false)],
    // Fleshy lobed fins below, like little legs, and the extra lobe in its tail.
    top: [
      (g, { cx, cy, rx, ry }) => {
        for (const dx of [1, -2]) ellipse(g, cx + dx, Math.round(cy + ry + 1), 1, 1.5, 'b');
        set(g, Math.round(cx - rx - 4), Math.round(cy), 'b');
      },
    ],
  },
  sirenian: { ...SEA_COW, tail: 'flukes' },
  'west-indian-manatee': SEA_COW,
  'amazonian-manatee': {
    ...SEA_COW,
    marks: [wrinkles(3), muzzle, (g, { cx, cy, ry }) => ellipse(g, cx + 2, cy + ry - 1, 2, 1, 'h')], // its pale chest patch
  },
  'west-african-manatee': { ...SEA_COW, body: [6, 3.5], marks: [wrinkles(4), muzzle] },
  'stellers-sea-cow': { ...SEA_COW, body: [7, 4.5], tail: 'flukes', marks: [wrinkles(2), muzzle] },
} as const satisfies Record<string, FinLook>;
