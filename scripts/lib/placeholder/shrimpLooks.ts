// Lobster, shrimp and krill looks (shrimp.ts), one per archetype: the
// carapace, tail, eye, claws and marks (art/README.md: cute, every species
// its own); a species' colours are in palettes.json. `crustacean` is the
// plain shrimp every other crustacean in the database uses.
import type { Grid, Key } from './grid.ts';
import { ellipse, line, set } from './grid.ts';

export interface ShrimpFrame {
  readonly phase: number;
  readonly s: number;
  readonly cx: number;
  readonly cy: number;
  readonly rx: number;
  readonly ry: number;
  readonly ground: number;
}

export type ShrimpMark = (g: Grid, f: ShrimpFrame) => void;

export interface ShrimpLook {
  readonly carapace: readonly [rx: number, ry: number];
  /** The tail's segments, and the key of every other one. */
  readonly segments: number;
  readonly band?: Key;
  readonly legLen: number;
  /** Room kept in front for claws. */
  readonly reach: number;
  /** The eye's radius on its stalk, and how far the antennae sweep back. */
  readonly eye: number;
  readonly antennae: number;
  readonly legKey?: Key;
  readonly blush?: boolean;
  readonly marks?: readonly ShrimpMark[];
  readonly top?: readonly ShrimpMark[];
}

/** A lobster's big claw held forward, opening and shutting, its tip pale. */
const claw: ShrimpMark = (g, { cx, cy, rx, ry, phase }) => {
  const [x, y] = [Math.round(cx + rx + 2), Math.round(cy + ry)];
  line(g, Math.round(cx + rx - 1), Math.round(cy + 1), x, y, 'b');
  ellipse(g, x + 0.5, y - 0.5, 1.8, 1.5, 'b');
  set(g, x + 2, y - 1, phase % 2 ? 'b' : '.');
  set(g, x + 2, y - 2, 'h');
};

export const SHRIMP_LOOKS = {
  crustacean: { carapace: [3.5, 2.5], segments: 4, legLen: 3, reach: 1, eye: 1.2, antennae: 6 },
  'american-lobster': {
    carapace: [3.5, 2.5],
    segments: 3,
    band: 's',
    legLen: 3,
    reach: 4,
    eye: 1,
    antennae: 8,
    top: [claw],
  },
  // Small and see-through pink, big black eyes, red spots.
  'antarctic-krill': {
    carapace: [3, 2],
    segments: 4,
    legLen: 3,
    reach: 1,
    eye: 1.8,
    antennae: 5,
    marks: [(g, { cx, cy }) => set(g, Math.round(cx - 1), Math.round(cy), 's')],
  },
  // A rainbow: green with blue bands, orange legs, its clubs folded under the head.
  'peacock-mantis-shrimp': {
    carapace: [3.5, 2.5],
    segments: 4,
    band: 's',
    legLen: 3,
    reach: 2,
    eye: 1.5,
    antennae: 4,
    top: [
      (g, { cx, cy, rx, ry }) => {
        const x = Math.round(cx + rx);
        line(g, x, Math.round(cy + 1), x + 1, Math.round(cy + ry + 1), 'a'); // the folded club
        set(g, x + 2, Math.round(cy + ry), 'a');
      },
    ],
  },
} as const satisfies Record<string, ShrimpLook>;

export type ShrimpLookName = keyof typeof SHRIMP_LOOKS;
