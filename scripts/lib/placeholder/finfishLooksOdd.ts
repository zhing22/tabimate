// The odd-shaped fish (finfishLooks.ts): the electric eel, long and dark
// with its orange throat and a spark crackling over it; the moray-like eel
// with its fin along the back; the leafy seadragon, slim and yellow with
// green leafy lobes; the catfish with its whiskers; the flatfish, a flat
// disc with orange spots and both eyes on top.
import type { FinLook } from './finfishLooks.ts';
import { spots } from './finfishMarks.ts';
import { dragonBody, eelBody, flatBody } from './finfishShapes.ts';
import { line, rect, set } from './grid.ts';

export const ODD_FISH_LOOKS = {
  'electric-eel': {
    body: [9, 1.5],
    tail: 'none',
    dorsal: 'ridge',
    shape: eelBody('under'),
    // A spark crackling over its head, flickering.
    top: [
      (g, { tip, cy, phase }) => {
        const [x, y] = [tip - 5 + (phase % 2), Math.round(cy - 6)];
        set(g, x, y, 'a');
        set(g, x + 1, y + 1, 'a');
        set(g, x, y + 2, 'a');
      },
    ],
  },
  eel: { body: [9, 1.5], tail: 'none', dorsal: 'ridge', shape: eelBody('over') },
  seadragon: {
    body: [5, 1.5],
    bill: 3,
    lift: -1,
    tail: 'none',
    dorsal: 'none',
    mouth: 'tube',
    back: false,
    belly: false,
    eyeUp: 1,
    eyeBack: -1,
    shape: dragonBody,
  },
  catfish: {
    body: [7, 2.5],
    tail: 'round',
    dorsal: 'small',
    mouth: 'whiskers',
    top: [(g, { tip, cy }) => line(g, tip, Math.round(cy), tip + 1, Math.round(cy - 2), 'o')], // whiskers up too
  },
  flatfish: {
    body: [6, 3.5],
    tail: 'round',
    dorsal: 'none',
    shape: flatBody,
    back: false,
    belly: false,
    blush: false,
    eyeUp: 2,
    marks: [spots('a', 6, false)],
    // Its other eye beside the first, on top: a flatfish has both on one side.
    top: [
      (g, { tip, cy }) => rect(g, tip - 1, Math.round(cy - 3), tip - 1, Math.round(cy - 2), 'o'),
    ],
  },
} as const satisfies Record<string, FinLook>;
