// Jellyfish looks (jelly.ts), one per archetype: the bell, where tentacles
// hang and how long, the arms and marks (art/README.md: cute, every species
// its own); a species' colours are in palettes.json. `jellyfish` is the
// plain jelly (and the jellyfish group's, and the database's jellies, corals
// and anemones).
import type { Grid } from './grid.ts';
import { set } from './grid.ts';

export interface JellyFrame {
  readonly phase: number;
  readonly cx: number;
  readonly cy: number;
  readonly rx: number;
  readonly ry: number;
}

export type JellyMark = (g: Grid, f: JellyFrame) => void;

export interface JellyLook {
  readonly bell: readonly [rx: number, ry: number];
  /** A square bell (a box jelly's). */
  readonly square?: boolean;
  /** Where tentacles hang, as fractions of the bell's half width, and their length. */
  readonly tentacles: readonly number[];
  readonly length: number;
  /** The frilly arms' length. */
  readonly arms: number;
  readonly marks?: readonly JellyMark[];
}

export const JELLY_LOOKS = {
  jellyfish: { bell: [5, 4], tentacles: [-0.9, -0.5, 0.5, 0.9], length: 7, arms: 6 },
  // A wide flat bell with four pink rings, a fringe of short tentacles.
  'moon-jellyfish': {
    bell: [6, 3],
    tentacles: [-1, -0.7, -0.4, 0.4, 0.7, 1],
    length: 2,
    arms: 5,
    marks: [
      (g, { cx, cy }) => {
        for (const dx of [-4, -2]) {
          set(g, Math.round(cx + dx), Math.round(cy - 1), 'a');
          set(g, Math.round(cx + dx + 1), Math.round(cy), 'a');
        }
      },
    ],
  },
  // A great red bell trailing a mass of long tentacles.
  'lions-mane-jellyfish': {
    bell: [5.5, 4],
    tentacles: [-1, -0.6, -0.2, 0.2, 0.6, 1],
    length: 10,
    arms: 6,
  },
  // A square bell and four long tentacles from its corners.
  'box-jellyfish': {
    bell: [4, 3.5],
    square: true,
    tentacles: [-1, -0.6, 0.6, 1],
    length: 11,
    arms: 3,
  },
} as const satisfies Record<string, JellyLook>;

export type JellyLookName = keyof typeof JELLY_LOOKS;
