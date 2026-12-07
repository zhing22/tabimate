// Flyers and leapers (insectLooks.ts): `insect`, the plain one for every
// insect in the database without a look of its own; `bee`, the honey bee's
// golden stripes and clear wings; the bumblebee's round fuzzy black body,
// yellow bands and white tail; the mantis's long neck, folded praying arms
// and green wings; the locust's yellow and big jumping legs; the emperor
// dragonfly's green thorax, long blue tail and long clear wings.
import type { InsectLook } from './insectLooks.ts';
import { onAbdomen } from './insectMarks.ts';
import { line, set } from './grid.ts';

export const FLYER_LOOKS = {
  insect: {
    head: 2.5,
    thorax: [2, 2],
    abdomen: [3, 2],
    legs: 6,
    legLen: 3,
    wings: 'buzz',
    antennae: 'short',
  },
  bee: {
    head: 2.5,
    thorax: [2, 2],
    abdomen: [3, 2.5],
    legs: 6,
    legLen: 3,
    wings: 'buzz',
    antennae: 'elbow',
    thoraxKey: 's',
    marks: [onAbdomen(3, 2.5, (dx) => (Math.round(dx + 10) % 2 === 0 ? 'o' : null))],
    top: [(g, { ax, by }) => set(g, ax - 4, by, 'o')], // the stinger
  },
  'buff-tailed-bumblebee': {
    head: 2.5,
    thorax: [2.5, 2.5],
    abdomen: [3.5, 3],
    legs: 6,
    legLen: 2,
    wings: 'buzz',
    antennae: 'elbow',
    blush: false,
    marks: [onAbdomen(3.5, 3, (dx) => (dx > 1 && dx < 2.5 ? 'a' : dx < -2 ? 'h' : null))],
    face: [(g, { tx, by }) => set(g, tx, by - 2, 'a')], // a yellow collar
  },
  'european-mantis': {
    head: 2,
    thorax: [1.5, 1],
    abdomen: [5, 1.5],
    legs: 4,
    legLen: 4,
    neck: 4,
    wings: 'folded',
    antennae: 'long',
    // Its praying arms, folded up in front.
    top: [
      (g, { tx, by, hx, hy }) => {
        const x = Math.round((tx + hx) / 2) + 1;
        line(g, x, Math.round((by + hy) / 2), x + 2, by + 1, 'b');
        line(g, x + 2, by + 1, x + 1, by - 1, 'b');
      },
    ],
  },
  'desert-locust': {
    head: 2.5,
    thorax: [2, 1.5],
    abdomen: [5, 1.5],
    legs: 4,
    legLen: 3,
    wings: 'folded',
    antennae: 'short',
    marks: [onAbdomen(5, 1.5, (dx, dy) => ((Math.round(dx) + dy) % 3 === 0 ? 's' : null))],
    // The big jumping hind leg: the thigh up along the body, the shin down.
    top: [
      (g, f) => {
        if (f.flying) return;
        line(g, f.tx, f.by + 1, f.ax - 1, f.by - 2, 'b');
        line(g, f.ax - 1, f.by - 2, f.ax - 3, f.ground, 's');
      },
    ],
  },
  'emperor-dragonfly': {
    head: 2.5,
    thorax: [2, 1.8],
    abdomen: [6, 1],
    legs: 6,
    legLen: 2,
    wings: 'dragon',
    antennae: 'none',
    thoraxKey: 'a',
    blush: false,
    marks: [onAbdomen(6, 1, (_dx, dy) => (dy < 0 ? 'o' : null))], // a black line along its tail
  },
} as const satisfies Record<string, InsectLook>;
