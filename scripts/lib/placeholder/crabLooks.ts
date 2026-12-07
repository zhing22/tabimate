// Crab looks (crab.ts), one per archetype: the shell, legs, claws and marks
// (art/README.md: cute, every species its own); a species' colours are in
// palettes.json. `crab` is the plain crab (and the crab group's, and the
// database's crabs, shrimps and lobsters).
import type { Grid, Key } from './grid.ts';
import { get, set } from './grid.ts';

export interface CrabFrame {
  readonly phase: number;
  readonly s: number;
  readonly cx: number;
  readonly cy: number;
  readonly rx: number;
  readonly ry: number;
  readonly ground: number;
}

export type CrabMark = (g: Grid, f: CrabFrame) => void;

export interface CrabLook {
  readonly shell: readonly [rx: number, ry: number];
  /** How high the legs hold the shell, and how far they reach out. */
  readonly legs: number;
  readonly reach: number;
  /** The near claw's size. */
  readonly claw: number;
  /** The legs', near claw's and claw tips' keys. */
  readonly legKey?: Key;
  readonly claws?: Key;
  readonly tips?: Key;
  readonly marks?: readonly CrabMark[];
}

/** Spots or spikes over the shell, `every` px apart. */
const dots =
  (k: Key, every: number): CrabMark =>
  (g, { cx, cy, rx, ry }) => {
    for (let y = Math.round(cy - ry); y <= cy + ry; y++)
      for (let x = Math.round(cx - rx); x <= cx + rx; x++)
        if (get(g, x, y) === 'b' && (x * 2 + y * 3) % every === 0) set(g, x, y, k);
  };

export const CRAB_LOOKS = {
  crab: { shell: [5, 3], legs: 4, reach: 2, claw: 2 },
  // Red, spiky all over, long legs, small claws.
  'red-king-crab': {
    shell: [4.5, 3],
    legs: 6,
    reach: 2,
    claw: 1.2,
    marks: [dots('s', 4), dots('h', 7)],
  },
  // A small body on very long thin legs, white spots.
  'japanese-spider-crab': {
    shell: [3.5, 2.5],
    legs: 7,
    reach: 4,
    claw: 1.2,
    marks: [dots('h', 5)],
  },
  // Big and purple, huge claws.
  'coconut-crab': { shell: [5, 3.5], legs: 4, reach: 2, claw: 2.2, tips: 'h' },
  // Olive shell with sharp side spines; blue legs and claws, red tips.
  'blue-crab': {
    shell: [5.5, 2.5],
    legs: 4,
    reach: 2,
    claw: 2,
    claws: 's',
    tips: 'a',
    marks: [
      (g, { cx, cy, rx }) => {
        set(g, Math.round(cx - rx - 1), Math.round(cy - 1), 'b');
        set(g, Math.round(cx + rx + 1), Math.round(cy - 1), 'b');
      },
    ],
  },
} as const satisfies Record<string, CrabLook>;

export type CrabLookName = keyof typeof CRAB_LOOKS;
