// Iguanas, monitors and their kind (lizardLooks.ts): `lizard`, the plain one
// for every lizard without a look of its own (and the database's
// salamanders); the green iguana's spiky crest, dewlap, cheek scale and
// banded tail; the marine iguana's dark scales and white salt crown; the
// gila monster's beaded black and orange and fat tail; the frilled lizard's
// great orange frill; the thorny devil's spikes and knob of a false head;
// the Komodo dragon's long snout and yellow forked tongue; the tuatara's
// white spiny crest.
import type { LizardLook, LizardMark } from './lizardLooks.ts';
import { crest, dewlap, eachScale, spikes, spots, tongue } from './lizardMarks.ts';
import { ellipse, line, rect, set } from './grid.ts';

/** Beads in blotches (a gila monster's). */
const blotches: LizardMark = (g, f) =>
  eachScale(g, f, (x, y) => ((Math.floor(x / 2) + Math.floor(y / 2)) % 2 ? 'h' : null));

/** A frill spread wide round the neck, ribbed. */
const frill: LizardMark = (g, { hx, hy, r }) => {
  ellipse(g, hx - 1, hy + 0.5, r + 2.5, r + 2, 'a');
  for (const [dx, dy] of [
    [-4, -3],
    [-4, 3],
    [-5, 0],
  ] as const)
    line(g, hx - 1, hy + 0.5, hx - 1 + dx, hy + 0.5 + dy, 's');
};

export const BIG_LIZARD_LOOKS = {
  lizard: { body: [5, 2], legs: 2, head: 3, snout: 1.5, tail: 'long' },
  'green-iguana': {
    body: [5, 2.5],
    legs: 2,
    head: 3,
    snout: 1.5,
    tail: 'long',
    tailBands: 's',
    marks: [crest('s')],
    face: [dewlap('b'), (g, { hx, hy }) => set(g, hx - 2, hy + 1, 'h')], // and its big cheek scale
  },
  'marine-iguana': {
    body: [5, 2.5],
    legs: 2,
    head: 3,
    snout: 1,
    tail: 'long',
    belly: false,
    marks: [crest('s')],
    // White salt crusted on its head.
    face: [
      (g, { hx, hy, r }) =>
        rect(g, hx - 1, Math.round(hy - r + 1), hx + 2, Math.round(hy - r + 1), 'h'),
    ],
  },
  'gila-monster': {
    body: [5.5, 2.5],
    legs: 2,
    head: 3,
    snout: 1,
    tail: 'fat',
    tailBands: 'h',
    marks: [blotches],
  },
  'frilled-lizard': {
    body: [4.5, 2],
    legs: 3,
    head: 2.5,
    snout: 1.5,
    tail: 'long',
    marks: [frill],
  },
  'thorny-devil': {
    body: [4.5, 3],
    legs: 2,
    head: 2.5,
    snout: 0.5,
    tail: 'long',
    marks: [
      spots('s', 4),
      spikes('s'),
      (g, { hx, hy, r }) => ellipse(g, hx - r - 0.5, hy - r + 0.5, 1, 1, 'b'), // the false head
    ],
    top: [(g, { hx, hy, r }) => set(g, hx, Math.round(hy - r - 0.5), 's')], // a spike on its brow
  },
  'komodo-dragon': {
    body: [6, 2.5],
    legs: 2,
    head: 3,
    snout: 2,
    tail: 'long',
    blush: false,
    top: [tongue],
  },
  tuatara: {
    body: [5, 2.5],
    legs: 2,
    head: 3,
    snout: 1,
    tail: 'long',
    marks: [spots('h', 7), crest('h')],
  },
} as const satisfies Record<string, LizardLook>;
