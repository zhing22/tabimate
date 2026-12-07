// Big cats (beastLooks.ts), flat-faced with pink noses: `big-cat`, the plain
// one for every big cat without a look of its own; the lion's shaggy mane
// and tufted tail, the tiger's black stripes and white cheeks, the snow
// leopard's pale grey rosettes and thick long tail, the cheetah's long legs,
// solid spots and tear lines, the leopard's rosettes, the jaguar's stocky
// build and rosettes with a spot inside, the clouded leopard's cloud
// blotches and short legs.
import { CAT, catMuzzle, tearLine } from './beastFaces.ts';
import type { BeastLook, Mark } from './beastLooks.ts';
import { eachFur, rosettes, spots } from './beastMarks.ts';
import { ellipse, rect, set } from './grid.ts';

/** Upright black stripes over the body. */
const tigerStripes: Mark = (g, f) =>
  eachFur(g, f, (x, y) => (x % 2 === 0 && (y < f.by + 1 || x % 4 === 0) ? 'o' : null));

/** Big cloudy blotches, darker at their edges. */
const clouds: Mark = (g, f) =>
  eachFur(g, f, (x, y) => {
    const [cx, cy] = [Math.floor(x / 3), Math.floor(y / 2)];
    if ((cx + cy) % 2) return null;
    return x % 3 === 0 ? 'o' : 's';
  });

export const BIG_CAT_LOOKS = {
  // The plain look: a tawny big cat with a dark tail tip, like a lioness.
  'big-cat': { ...CAT, body: [5.5, 3], legs: 5, tail: 'dark-tip' },
  lion: {
    ...CAT,
    body: [5.5, 3],
    legs: 5,
    tail: 'dark-tip',
    // The shaggy mane round the head, down over the chest.
    marks: [(g, { hx, hy, r }) => ellipse(g, hx - 1, hy + 0.5, r + 1.5, r + 1.5, 's')],
  },
  tiger: {
    ...CAT,
    body: [5.5, 3],
    tail: 'ringed',
    marks: [tigerStripes],
    face: [
      catMuzzle,
      (g, { hx, hy }) => {
        rect(g, hx - 2, hy + 1, hx - 1, hy + 2, 'h'); // white cheeks
        set(g, hx - 1, hy - 3, 'o'); // stripes on the brow
        set(g, hx + 1, hy - 3, 'o');
        set(g, hx - 3, hy - 1, 'o');
      },
    ],
  },
  'snow-leopard': { ...CAT, body: [5.5, 3], tail: 'plume', marks: [rosettes] },
  cheetah: {
    ...CAT,
    body: [5, 2.5],
    legs: 6,
    head: 3.5,
    tail: 'ringed',
    marks: [spots('o', 4)],
    face: [catMuzzle, tearLine],
  },
  leopard: { ...CAT, body: [5.5, 3], tail: 'cat', marks: [rosettes] },
  jaguar: {
    ...CAT,
    body: [5.5, 3.5],
    head: 4.5,
    tail: 'dark-tip',
    marks: [rosettes, spots('o', 9, 2)],
  },
  'clouded-leopard': { ...CAT, body: [5.5, 3], legs: 3, tail: 'plume', marks: [clouds] },
} as const satisfies Record<string, BeastLook>;
