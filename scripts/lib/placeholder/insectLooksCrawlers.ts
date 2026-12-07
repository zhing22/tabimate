// Ants and beetles (insectLooks.ts): `ant`, the bullet ant's dark red-brown,
// thin waist and elbowed antennae; the red wood ant's red head and thorax on
// black; `beetle`, the plain one, a dome of hard wing cases; the Hercules
// beetle's long horn and spotted olive back; the stag beetle's great antler
// jaws; the seven-spot ladybird's red dome with black spots and white cheeks;
// the sacred scarab's black dome rolling its ball.
import type { InsectLook } from './insectLooks.ts';
import { onAbdomen } from './insectMarks.ts';
import { ellipse, line, rect, set } from './grid.ts';

const ANT = {
  head: 3,
  thorax: [1.5, 1.5],
  abdomen: [3.5, 2.5],
  waist: 1,
  legs: 6,
  legLen: 4,
  antennae: 'elbow',
} as const;
const BEETLE = {
  head: 2.5,
  thorax: [2, 2],
  abdomen: [3.5, 2.5],
  legs: 6,
  legLen: 2,
  wings: 'elytra',
  antennae: 'short',
} as const;

export const CRAWLER_LOOKS = {
  ant: ANT,
  'red-wood-ant': { ...ANT, thoraxKey: 'h', headKey: 'h' },
  beetle: BEETLE,
  'hercules-beetle': {
    ...BEETLE,
    reach: 2,
    headKey: 's',
    marks: [
      onAbdomen(4, 3, (dx, dy) => ((Math.round(dx) * 2 + dy * 3 + 20) % 5 === 0 ? 'o' : null)),
    ],
    // The long horn curving up from its head, a shorter one below.
    top: [
      (g, { hx, hy, r }) => {
        line(g, hx, Math.round(hy - r), hx + 3, Math.round(hy - r - 3), 's');
        set(g, hx + 3, Math.round(hy - r - 2), 's');
        line(g, hx + 2, hy + 1, hx + 3, hy, 's');
      },
    ],
  },
  'european-stag-beetle': {
    ...BEETLE,
    reach: 2,
    headKey: 's',
    // Great antler-like jaws reaching forward.
    top: [
      (g, { hx, hy, r }) => {
        const x = Math.round(hx + r);
        line(g, x, hy - 1, x + 2, hy - 3, 'b');
        set(g, x + 2, hy - 3, 'b');
        line(g, x, hy + 1, x + 3, hy, 'b');
      },
    ],
  },
  'seven-spot-ladybird': {
    ...BEETLE,
    abdomen: [3.5, 3],
    headKey: 's',
    legKey: 'o',
    marks: [
      onAbdomen(5, 4, (dx, dy) => ((Math.round(dx) * 2 + dy * 3 + 30) % 7 === 0 ? 'o' : null)),
    ],
    face: [(g, { hx, hy }) => set(g, hx - 1, hy + 1, 'h')], // white cheeks
    blush: false,
  },
  // Black and gleaming, rolling its ball behind it.
  'sacred-scarab': {
    ...BEETLE,
    blush: false,
    marks: [onAbdomen(5, 4, (dx, dy) => (dx + dy === -3 ? 'h' : null))],
    top: [
      (g, { ax, ground }) => {
        ellipse(g, ax - 6, ground - 2, 2, 2, 'a');
        rect(g, ax - 7, ground - 3, ax - 7, ground - 3, 'h');
      },
    ],
  },
} as const satisfies Record<string, InsectLook>;
