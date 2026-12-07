// Tapirs (beastLooksGiants.ts): a barrel body on short legs, a short trunk
// drooping over the mouth, small round ears rimmed in white. The Malayan
// tapir's black front and legs and white saddle, the Baird's pale cheeks
// and throat, the South American's dark crest of a mane, the mountain
// tapir's woolly coat and white lips.
import type { BeastLook, Mark } from './beastLooks.ts';
import { spots } from './beastMarks.ts';
import { neckMane, rearHalf } from './beastMarksBig.ts';
import { ellipse, rect } from './grid.ts';

/** The short trunk, drooping at its tip. */
const trunk: Mark = (g, { tip, hy }) =>
  rect(g, tip, Math.round(hy + 1), tip, Math.round(hy + 2), 'b');

const TAPIR = {
  body: [5.5, 3.5],
  legs: 3,
  head: 3,
  snout: 2.5,
  snoutHigh: 1,
  muzzle: 'b',
  nose: 'b',
  ears: 'round',
  earInside: 'h',
  tail: 'stub',
  belly: false,
} as const;

export const TAPIR_LOOKS = {
  'malayan-tapir': { ...TAPIR, marks: [rearHalf('h', 0.6)], face: [trunk] },
  'bairds-tapir': {
    ...TAPIR,
    face: [trunk, (g, { hx, hy }) => ellipse(g, hx + 0.5, hy + 2, 2, 1, 'h')], // pale cheeks
  },
  'south-american-tapir': { ...TAPIR, face: [trunk, neckMane('o')] },
  'mountain-tapir': {
    ...TAPIR,
    marks: [spots('s', 3)], // woolly
    face: [
      trunk,
      (g, { tip, hy }) => rect(g, tip - 2, Math.round(hy + 2), tip, Math.round(hy + 2), 'h'),
    ],
  },
} as const satisfies Record<string, BeastLook>;
