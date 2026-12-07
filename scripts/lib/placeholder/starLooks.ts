// Starfish and blob looks (star.ts), one per archetype: the disc, the arms
// and marks (art/README.md: cute, every species its own); a species'
// colours are in palettes.json. `animal` is a soft round blob with a face,
// for any animal with no class and no look of its own; `starfish` the plain
// sea star (the database's sea stars).
import type { Grid } from './grid.ts';
import { get, set } from './grid.ts';

export interface StarFrame {
  readonly phase: number;
  readonly cx: number;
  readonly cy: number;
  readonly rx: number;
  readonly ry: number;
  readonly rock: number;
}

export type StarMark = (g: Grid, f: StarFrame) => void;

export interface StarLook {
  readonly disc: readonly [rx: number, ry: number];
  readonly arms: number;
  readonly armLen: number;
  readonly armWidth: number;
  /** A spine at each arm's tip. */
  readonly spines?: boolean;
  readonly marks?: readonly StarMark[];
}

/** Bumps or spines scattered over the body. */
const bumps =
  (every: number): StarMark =>
  (g) => {
    for (let y = 1; y < 23; y++)
      for (let x = 1; x < 23; x++)
        if (get(g, x, y) === 'b' && (x * 2 + y * 3) % every === 0) set(g, x, y, 's');
  };

export const STAR_LOOKS = {
  animal: { disc: [6, 5], arms: 0, armLen: 0, armWidth: 0, marks: [bumps(9)] },
  starfish: { disc: [3, 3], arms: 5, armLen: 8, armWidth: 2.5, marks: [bumps(5)] },
  // A wide disc with many short arms, spiny all over, the spines' tips bright.
  'crown-of-thorns-starfish': {
    disc: [4.5, 4.5],
    arms: 13,
    armLen: 7,
    armWidth: 1.3,
    spines: true,
    marks: [bumps(4)],
  },
} as const satisfies Record<string, StarLook>;

export type StarLookName = keyof typeof STAR_LOOKS;
