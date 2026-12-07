// Chameleons and geckos (lizardLooks.ts): the veiled chameleon's tall casque,
// curled tail and yellow bands; the panther chameleon's blue body, red bars
// and white side stripe; the leopard gecko's black spots and fat banded
// tail; the tokay's blue-grey with orange spots and sticky toes; `gecko`,
// the plain one for the database's geckos.
import type { LizardLook, LizardMark } from './lizardLooks.ts';
import { bands, crest, sideStripe, spots } from './lizardMarks.ts';
import { ellipse } from './grid.ts';

/** A chameleon's casque, a helmet rising behind its head. */
const casque =
  (tall: number): LizardMark =>
  (g, { hx, hy, r }) =>
    ellipse(g, hx - 1, hy - r + 0.5, 1.5, tall, 'b');

const CHAMELEON = { body: [4, 3], legs: 3, head: 3, snout: 0.5, tail: 'curl', toes: 's' } as const;
const GECKO = { body: [4.5, 2], legs: 2, head: 3.5, snout: 1 } as const;

export const SMALL_LIZARD_LOOKS = {
  'veiled-chameleon': { ...CHAMELEON, marks: [casque(2.5), bands('h', 3), crest('b')] },
  'panther-chameleon': { ...CHAMELEON, marks: [casque(1.5), bands('a', 3), sideStripe('h')] },
  'leopard-gecko': { ...GECKO, tail: 'fat', tailBands: 'h', marks: [spots('o', 4)] },
  'tokay-gecko': {
    ...GECKO,
    body: [5, 2],
    tail: 'long',
    tailBands: 'h',
    toes: 'h',
    marks: [spots('a', 4)],
  },
  gecko: { ...GECKO, tail: 'long', toes: 'h', marks: [spots('s', 6)] },
} as const satisfies Record<string, LizardLook>;
