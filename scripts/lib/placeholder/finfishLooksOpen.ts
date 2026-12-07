// Open-water fish (finfishLooks.ts): the barracuda's long silver body, dark
// bars and jutting jaw, the salmon's black spots and pink stripe, the
// bluefin tuna's dark blue back, crescent fins and yellow finlets, the
// swordfish's sword and tall sickle fin, the ocean sunfish's great round
// body, tall fins above and below and frill of a tail.
import type { FinLook } from './finfishLooks.ts';
import { eachScale, spots } from './finfishMarks.ts';
import { rect, set } from './grid.ts';

export const OPEN_FISH_LOOKS = {
  barracuda: {
    body: [7.5, 2.5],
    tail: 'fork',
    dorsal: 'double',
    mouth: 'jaw',
    marks: [
      (g, f) =>
        eachScale(g, f, (x, y) => ((x + y) % 3 === 0 && y < f.cy && x < f.tip - 3 ? 's' : null)),
      spots('o', 11, false),
    ],
  },
  salmon: {
    body: [7, 3.5],
    tail: 'fork',
    dorsal: 'small',
    marks: [
      (g, f) => eachScale(g, f, (x, y) => (y === Math.round(f.cy) && x < f.tip - 3 ? 'a' : null)), // the pink stripe
      spots('o', 7, true), // black spots
      (g, f) => set(g, Math.round(f.cx - f.rx + 2), Math.round(f.cy - f.ry) - 1, 'b'), // the little fatty fin
    ],
  },
  tuna: {
    body: [7, 3.5],
    tail: 'crescent',
    dorsal: 'crescent',
    blush: false,
    marks: [
      (g, f) => eachScale(g, f, (_x, y) => (y < f.cy ? 's' : null)), // the dark blue back
      // Yellow finlets along the back and belly before the tail.
      (g, { cx, cy, rx, ry }) => {
        for (let x = Math.round(cx - rx + 1); x <= cx - rx + 3; x += 2) {
          set(g, x, Math.round(cy - ry + 1), 'a');
          set(g, x, Math.round(cy + ry - 1), 'a');
        }
      },
    ],
  },
  swordfish: {
    body: [5, 2.5],
    bill: 5,
    tail: 'crescent',
    dorsal: 'crescent',
    marks: [(g, f) => eachScale(g, f, (_x, y) => (y < f.cy ? 's' : null))],
    // The long flat sword.
    top: [
      (g, { tip, cy }) => {
        rect(g, tip, Math.round(cy), tip + 3, Math.round(cy), 'b');
        rect(g, tip + 4, Math.round(cy), tip + 6, Math.round(cy), 'h');
      },
    ],
  },
  sunfish: { body: [4.5, 5], tail: 'frill', dorsal: 'tall', anal: true },
} as const satisfies Record<string, FinLook>;
