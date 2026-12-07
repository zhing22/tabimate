// Wolves and foxes (beastLooks.ts), with a muzzle and dark nose: `canine`,
// the plain one for every wild dog without a look of its own; the grey
// wolf's pale mask and dark saddle, the red wolf's tawny coat, the
// Ethiopian wolf's red coat, long snout and white throat, the red fox's
// black socks and white-tipped brush, the arctic fox's white coat and small
// round ears, the fennec's enormous ears, the kit fox's big ears and
// black-tipped tail, the gray fox's rusty sides and black back stripe.
import { chin, DOG } from './beastFaces.ts';
import type { BeastLook, Mark } from './beastLooks.ts';
import { eachFur, topOf } from './beastMarks.ts';
import { ellipse, rect, set } from './grid.ts';

/** A darker saddle over the back. */
const saddle: Mark = (g, f) => eachFur(g, f, (_x, y) => (y < f.by - 1 ? 's' : null));

/** A pale mask: cheeks and muzzle. */
const mask: Mark = (g, { hx, hy, tip }) => rect(g, hx - 1, hy + 1, tip - 1, hy + 2, 'h');

export const CANINE_LOOKS = {
  // The plain look: a grey wild dog with a pale chin and a bushy tail.
  canine: { ...DOG, body: [5.5, 3], tail: 'bushy', face: [chin] },
  'grey-wolf': { ...DOG, body: [5, 3], legs: 5, tail: 'fox-dark', marks: [saddle], face: [mask] },
  'red-wolf': { ...DOG, body: [5, 3], legs: 5, tail: 'fox-dark', marks: [saddle], face: [chin] },
  'ethiopian-wolf': {
    ...DOG,
    body: [5, 2.5],
    legs: 5,
    snout: 2.5,
    tail: 'fox-dark',
    // A white throat and chest.
    marks: [(g, { bx, by, rx }) => ellipse(g, bx + rx - 1, by - 0.5, 1.5, 2, 'h')],
    face: [chin],
  },
  'red-fox': {
    ...DOG,
    body: [5, 2.5],
    legs: 3,
    earInside: 'o',
    tail: 'fox',
    socks: ['o', 2],
    face: [chin],
  },
  'arctic-fox': { ...DOG, body: [5, 3], legs: 3, snout: 1.5, ears: 'round', tail: 'fox' },
  'fennec-fox': { ...DOG, body: [4, 2.5], legs: 3, ears: 'huge', tail: 'fox-dark', face: [chin] },
  'kit-fox': { ...DOG, body: [4.5, 2.5], ears: 'huge', tail: 'fox-dark', face: [chin] },
  'gray-fox': {
    ...DOG,
    body: [5, 2.5],
    legs: 3,
    tail: 'fox-dark',
    // Rusty sides, and a black stripe down the back.
    marks: [
      (g, f) => eachFur(g, f, (_x, y) => (y > f.by - 0.5 ? 's' : null)),
      (g, f) => {
        for (let x = Math.round(f.bx - f.rx + 1); x < f.bx + f.rx - 1; x++)
          set(g, x, topOf(g, x, 2), 'o');
      },
    ],
    face: [chin],
  },
} as const satisfies Record<string, BeastLook>;
