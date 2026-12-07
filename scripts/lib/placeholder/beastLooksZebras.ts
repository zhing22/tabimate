// Horses and the giraffe (beastLooks.ts): `hoofed`, the plain horse-like one
// the days compiled before these looks still draw; the plains zebra's broad
// stripes with brown shadow stripes between, the Grévy's zebra's thin dense
// stripes, white belly and big round ears, the mountain zebra's white belly
// and dewlap, each with its upright mane and black muzzle; the giraffe's
// long neck, patches, pale legs and ossicones.
import type { BeastLook, Mark } from './beastLooks.ts';
import { eachFur } from './beastMarks.ts';
import { giraffePatches, neckMane, zebraStripes } from './beastMarksBig.ts';
import { rect, set } from './grid.ts';

const HORSE = {
  legs: 5,
  neck: 3,
  head: 3,
  snout: 2,
  snoutHigh: 1.2,
  muzzle: 'b',
  nose: 'o',
  ears: 'pointy',
  tail: 'tuft',
  belly: false,
} as const;

/** Brown shadow stripes between the black ones, over the rump. */
const shadowStripes: Mark = (g, f) =>
  eachFur(g, f, (x) => (x % 3 === 1 && x < f.bx - 1 ? 's' : null));

export const ZEBRA_LOOKS = {
  hoofed: { ...HORSE, body: [5.5, 3], face: [neckMane('s')] },
  'plains-zebra': {
    ...HORSE,
    body: [5.5, 3],
    face: [zebraStripes(3, false), shadowStripes, neckMane('o')],
  },
  'grevys-zebra': {
    ...HORSE,
    body: [5.5, 3],
    legs: 4,
    ears: 'huge',
    belly: true,
    face: [zebraStripes(2, true), neckMane('o')],
  },
  'mountain-zebra': {
    ...HORSE,
    body: [5, 3],
    belly: true,
    face: [
      zebraStripes(3, true),
      neckMane('o'),
      (g, { hx, hy, r }) => set(g, hx - 1, Math.round(hy + r + 1), 'b'), // the dewlap
    ],
  },
  giraffe: {
    ...HORSE,
    body: [4.5, 2.5],
    legWidth: 1,
    neck: 7,
    neckWidth: 1,
    head: 2.5,
    snout: 1.5,
    ears: 'side',
    face: [giraffePatches],
    // Two ossicones with dark tufts on top.
    top: [
      (g, { hx, hy, r }) => {
        const y = Math.round(hy - r);
        rect(g, hx - 1, y - 1, hx - 1, y, 'b');
        rect(g, hx + 1, y - 1, hx + 1, y, 'b');
        set(g, hx - 1, y - 2, 'o');
        set(g, hx + 1, y - 2, 'o');
      },
    ],
  },
} as const satisfies Record<string, BeastLook>;
