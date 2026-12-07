// The faces cats and dogs share (beastLooks*.ts): a cat's flat face with a
// pale muzzle and pink nose, a dog's muzzle and dark nose, a pale chin,
// black tear lines.
import type { BeastFrame, Mark } from './beastLooks.ts';
import { line, rect, set, type Grid } from './grid.ts';

/** A cat's flat face: a pale muzzle inside the round head, under the nose. */
export function catMuzzle(g: Grid, { tip, hy }: BeastFrame): void {
  rect(g, tip - 2, hy + 1, tip - 1, hy + 2, 'h');
  set(g, tip - 3, hy + 2, 'h');
}

export const CAT = {
  head: 4,
  snout: 0,
  nose: 'a',
  noseY: 1,
  ears: 'cat',
  legs: 4,
  face: [catMuzzle],
} as const;

export const DOG = {
  head: 3.5,
  snout: 2,
  muzzle: 'b',
  nose: 'o',
  ears: 'pointy',
  legs: 4,
} as const;

/** A pale chin and throat under the muzzle. */
export const chin: Mark = (g, { tip, hy }) => rect(g, tip - 2, hy + 2, tip - 1, hy + 2, 'h');

/** Black tear lines from the eye down to the muzzle. */
export const tearLine: Mark = (g, { hx, hy }) => line(g, hx + 1, hy + 1, hx + 2, hy + 2, 'o');
