// Butterfly looks (butterfly.ts), one per archetype: wing sizes and a wing
// pattern (art/README.md: cute, every species its own); a species' colours
// are in palettes.json. `butterfly` is the plain one every other butterfly
// and moth in the database uses.
import type { Key } from './grid.ts';

export type Wing = 'fore' | 'hind';
/**
 * The key for a wing pixel at (u, v): u from the hinge (-1) to the tip (1),
 * v across the wing (-1..1); null leaves the base.
 */
export type WingPattern = (wing: Wing, u: number, v: number) => Key | null;

export interface ButterflyLook {
  /** Each wing's length (hinge to tip) and width. */
  readonly fore: readonly [length: number, width: number];
  readonly hind: readonly [length: number, width: number];
  readonly pattern: WingPattern;
  /** The body's and head's keys: the shadow (dark) by default. */
  readonly body?: Key;
  readonly head?: Key;
  readonly blush?: boolean;
  /** Long tails trailing from the hindwings (a luna moth's). */
  readonly tails?: boolean;
}

const edge = (u: number, v: number) => u * u + v * v;

export const BUTTERFLY_LOOKS = {
  // A soft border and a pale spot on the forewing.
  butterfly: {
    fore: [12, 7],
    hind: [8, 6],
    pattern: (w, u, v) =>
      edge(u, v) > 0.65 ? 's' : w === 'fore' && edge(u - 0.1, v + 0.3) < 0.05 ? 'h' : null,
  },
  // Orange, black veins, a black border dotted with white.
  'monarch-butterfly': {
    fore: [12, 7],
    hind: [8, 6],
    pattern: (_w, u, v) => {
      const e = edge(u, v);
      if (e > 0.6) return e > 0.72 && Math.round((u + v) * 5) % 2 === 0 ? 'h' : 'o';
      return Math.abs(v) < 0.12 && u > -0.6 ? 'o' : null; // a vein down the middle
    },
  },
  // Long, narrow black forewings with a band of green; green hindwings, a yellow body.
  'queen-alexandras-birdwing': {
    fore: [13, 6],
    hind: [7, 5],
    body: 'a',
    head: 's',
    blush: false,
    pattern: (w, u, v) => {
      if (w === 'hind') return edge(u, v) > 0.6 ? 'b' : 'h';
      return Math.abs(v + 0.1) < 0.35 && u > -0.5 ? 'h' : null;
    },
  },
  // Brilliant blue, a wide black border with white dots.
  'menelaus-blue-morpho': {
    fore: [12, 8],
    hind: [8, 7],
    pattern: (_w, u, v) => {
      const e = edge(u, v);
      if (e < 0.5) return null;
      return e > 0.6 && Math.round((u - v) * 6) % 4 === 0 ? 'h' : 'o';
    },
  },
  // Orange-pink, black forewing tips with white spots, a dotted hindwing border.
  'painted-lady': {
    fore: [12, 7],
    hind: [8, 6],
    pattern: (w, u, v) => {
      if (w === 'fore' && u > 0.35) return edge(u - 0.65, v) < 0.05 ? 'h' : 'o'; // black tip, white spots
      if (w === 'hind' && edge(u, v) > 0.65) return Math.round(v * 4) % 2 ? 'o' : 's'; // a dotted border
      return null;
    },
  },
  // Huge rusty wings, each with a white window, pale borders.
  'atlas-moth': {
    fore: [13, 8],
    hind: [8, 7],
    pattern: (_w, u, v) => {
      if (edge(u - 0.1, v) < 0.06) return 'h';
      return edge(u, v) > 0.7 ? 's' : null;
    },
  },
  // Pale green, an eyespot on every wing, a white furry body, long tails.
  'luna-moth': {
    fore: [11, 7],
    hind: [8, 6],
    body: 'h',
    tails: true,
    pattern: (_w, u, v) => {
      const e = edge(u - 0.1, v);
      if (e < 0.03) return 'a';
      return e < 0.09 ? 'o' : null;
    },
  },
} as const satisfies Record<string, ButterflyLook>;

export type ButterflyLookName = keyof typeof BUTTERFLY_LOOKS;
