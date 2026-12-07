// Salamanders and newts (lizardLooks.ts), on the lizard's low body, smooth
// and smiling: `amphibian` is the plain newt (and the salamander group's,
// and every amphibian in the database without a look of its own); the
// axolotl's pink feathery gills and finned tail; the Chinese and Japanese
// giant salamanders' flat wrinkled bodies, mottled; the hellbender's skin
// folds; the olm's pale slender body, tiny eyes and red gills; the fire
// salamander's yellow blotches on black; the great crested newt's jagged
// crest and spotted orange belly.
import type { LizardLook, LizardMark } from './lizardLooks.ts';
import { crest, eachScale, spots } from './lizardMarks.ts';
import { line, set } from './grid.ts';

/** Feathery gills fanning out behind the head, three a side, each with a frond at its tip. */
const gills =
  (k: 'a' | 's'): LizardMark =>
  (g, { hx, hy, r }) => {
    const x = Math.round(hx - r + 1);
    for (const [dx, dy] of [
      [-2, -4],
      [-4, -2],
      [-3, 1],
    ] as const) {
      line(g, x, hy, x + dx, hy + dy, k);
      set(g, x + dx - 1, hy + dy, k);
      set(g, x + dx, hy + dy - 1, k);
    }
  };

/** A wrinkled fold of skin along the side. */
const fold: LizardMark = (g, f) =>
  eachScale(g, f, (x, y) => (y === Math.round(f.by + 0.5 + ((x % 3) - 1) * 0.5) ? 'h' : null));

const NEWT = { body: [5, 2], legs: 2, head: 3, snout: 1, tail: 'long' } as const;
const GIANT = {
  body: [6, 1.5],
  legs: 2,
  head: 3,
  snout: 1,
  snoutHigh: 1.4,
  raise: 0,
  tail: 'long',
} as const;

export const SALAMANDER_LOOKS = {
  amphibian: NEWT,
  axolotl: { ...NEWT, head: 3.5, top: [gills('a')], marks: [crest('h', 1)] },
  'chinese-giant-salamander': { ...GIANT, marks: [spots('s', 5), fold] },
  'japanese-giant-salamander': { ...GIANT, marks: [spots('s', 3), fold] },
  hellbender: { ...GIANT, body: [5.5, 1.5], marks: [fold, spots('s', 7)] },
  olm: { ...NEWT, body: [6, 1.2], legs: 1, head: 2.5, snout: 2, eye: 'tiny', top: [gills('a')] },
  'fire-salamander': { ...NEWT, tailBands: 'h', marks: [spots('h', 3)] },
  'great-crested-newt': { ...NEWT, tailBands: 's', marks: [crest('s', 1), spots('o', 6)] },
} as const satisfies Record<string, LizardLook>;
