// Ray looks (ray.ts), one per archetype: the disc, how far the wing tips
// reach, the tail and marks (art/README.md: cute, every species its own);
// a species' colours are in palettes.json. `ray` is the plain ray (and the
// ray group's, and every ray in the database without a look of its own).
import type { Grid } from './grid.ts';
import { rect, set } from './grid.ts';

export interface RayFrame {
  readonly phase: number;
  readonly cx: number;
  readonly cy: number;
  readonly rx: number;
  readonly ry: number;
  readonly beat: number;
}

export type RayMark = (g: Grid, f: RayFrame) => void;

export interface RayLook {
  readonly disc: readonly [rx: number, ry: number];
  /** How far the wing tips reach past the disc. */
  readonly wings: number;
  readonly tail: number;
  /** A stinging barb near the tail's root. */
  readonly barb?: boolean;
  /** A snout past the disc's front. */
  readonly snout?: number;
  readonly marks?: readonly RayMark[];
}

/** Spots scattered over the back. */
const spots =
  (every: number): RayMark =>
  (g, { cx, cy, rx, ry }) => {
    for (let y = Math.round(cy - ry); y < cy + ry; y++)
      for (let x = Math.round(cx - rx); x < cx + rx - 3; x++)
        if ((x * 2 + y * 3) % every === 0) set(g, x, y, 'h');
  };

export const RAY_LOOKS = {
  ray: { disc: [5.5, 3], wings: 3, tail: 7, barb: true },
  // Broad wings, short tail, horn-like head fins, white shoulder patches.
  'giant-oceanic-manta-ray': {
    disc: [5.5, 2.5],
    wings: 5,
    tail: 4,
    snout: 1,
    marks: [
      (g, { cx, cy, rx }) => {
        rect(
          g,
          Math.round(cx + rx),
          Math.round(cy - 2),
          Math.round(cx + rx + 1),
          Math.round(cy - 2),
          'b',
        );
        rect(
          g,
          Math.round(cx + rx),
          Math.round(cy + 1),
          Math.round(cx + rx + 1),
          Math.round(cy + 1),
          'b',
        );
        set(g, Math.round(cx - 1), Math.round(cy - 2), 'h');
        set(g, Math.round(cx), Math.round(cy - 2), 'h');
      },
    ],
  },
  // White spots, a duck-like snout, a long tail.
  'spotted-eagle-ray': {
    disc: [5, 2.5],
    wings: 4,
    tail: 8,
    snout: 1,
    marks: [
      spots(5),
      (g, { cx, cy, rx }) =>
        rect(g, Math.round(cx + rx), Math.round(cy), Math.round(cx + rx + 1), Math.round(cy), 'b'),
    ],
  },
  'common-stingray': { disc: [5, 3.5], wings: 1, tail: 8, barb: true },
} as const satisfies Record<string, RayLook>;

export type RayLookName = keyof typeof RAY_LOOKS;
