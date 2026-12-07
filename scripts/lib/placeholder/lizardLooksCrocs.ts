// Crocodiles and alligators (lizardLooks.ts), on the lizard's low body: a
// long toothy snout grinning, a row of scutes along the back and tail.
// `reptile` is the plain crocodile (and the crocodile group's, and every
// reptile in the database without a look of its own); the saltwater
// crocodile's dark tail bands, the Nile crocodile's spots, the American
// crocodile's narrow snout, the mugger's broad short snout, the gharial's
// long thin snout with its knob, the alligator's black coat and broad
// rounded snout, the spectacled caiman's ridge between the eyes.
import type { LizardLook, LizardMark } from './lizardLooks.ts';
import { crest, spots } from './lizardMarks.ts';
import { ellipse, set } from './grid.ts';

/** Teeth peeking along the grin. */
const teeth: LizardMark = (g, { tip, hy, r }) => {
  for (let x = Math.round(tip - 5); x <= tip - 2; x += 2)
    set(g, x, Math.round(hy + r * 0.5 + 1), 'h');
};

const CROC = {
  body: [6, 2],
  legs: 2,
  head: 2.5,
  snout: 4,
  snoutHigh: 1.2,
  raise: 0,
  tail: 'long',
  marks: [crest('s')],
  face: [teeth],
} as const;

export const CROCODILE_LOOKS = {
  reptile: CROC,
  'saltwater-crocodile': { ...CROC, tailBands: 's' },
  'nile-crocodile': { ...CROC, marks: [crest('s'), spots('s', 5)] },
  'american-crocodile': { ...CROC, snoutHigh: 0.9 },
  'mugger-crocodile': { ...CROC, snout: 3, snoutHigh: 1.6 },
  gharial: {
    ...CROC,
    head: 2,
    snout: 6,
    snoutHigh: 0.6,
    // The knob (ghara) on the tip of its snout.
    top: [(g, { tip, hy }) => ellipse(g, tip - 0.5, hy - 0.5, 1, 1, 's')],
  },
  'american-alligator': { ...CROC, snout: 3.5, snoutHigh: 1.6 },
  'spectacled-caiman': {
    ...CROC,
    snout: 3.5,
    face: [teeth, (g, { hx, hy, r }) => set(g, Math.round(hx + r), Math.round(hy - 1), 's')],
  },
} as const satisfies Record<string, LizardLook>;
