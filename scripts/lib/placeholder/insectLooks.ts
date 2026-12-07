// Insect, spider and scorpion looks (insect.ts), one per archetype: the
// segments, legs, wings, antennae and marks (art/README.md: cute, every
// species its own); a species' colours are in palettes.json. Flyers and the
// rest (insectLooksFlyers.ts), ants and beetles (insectLooksCrawlers.ts),
// spiders and scorpions (insectLooksArachnids.ts).
import type { Grid, Key } from './grid.ts';
import { ARACHNID_LOOKS } from './insectLooksArachnids.ts';
import { CRAWLER_LOOKS } from './insectLooksCrawlers.ts';
import { FLYER_LOOKS } from './insectLooksFlyers.ts';

/** Where a frame's parts go: the abdomen's, thorax's and head's centres. */
export interface InsectFrame {
  readonly ground: number;
  readonly phase: number;
  readonly flying: boolean;
  readonly s: number;
  readonly ax: number;
  readonly tx: number;
  readonly by: number;
  readonly hx: number;
  readonly hy: number;
  readonly r: number;
}

export type InsectMark = (g: Grid, f: InsectFrame) => void;
export type InsectWing = 'buzz' | 'elytra' | 'dragon' | 'folded' | 'none';

export interface InsectLook {
  readonly head: number;
  readonly thorax: readonly [rx: number, ry: number];
  readonly abdomen: readonly [rx: number, ry: number];
  /** How far the abdomen hangs below (+) the thorax's line, and a gap before it (an ant's waist). */
  readonly drop?: number;
  readonly waist?: number;
  readonly legs: 4 | 6 | 8;
  readonly legLen: number;
  readonly legStyle?: 'straight' | 'arch';
  readonly wings?: InsectWing;
  readonly antennae?: 'long' | 'short' | 'elbow' | 'none';
  /** A neck raising the head (a mantis's), the head lifted, and room kept in front of it. */
  readonly neck?: number;
  readonly headUp?: number;
  readonly reach?: number;
  readonly headKey?: Key;
  readonly thoraxKey?: Key;
  readonly abdomenKey?: Key;
  readonly legKey?: Key;
  readonly blush?: boolean;
  /** Marks on the body (before the head), on the face (before the eye), and over it all. */
  readonly marks?: readonly InsectMark[];
  readonly face?: readonly InsectMark[];
  readonly top?: readonly InsectMark[];
}

export const INSECT_LOOKS = {
  ...FLYER_LOOKS,
  ...CRAWLER_LOOKS,
  ...ARACHNID_LOOKS,
} as const satisfies Record<string, InsectLook>;

export type InsectLookName = keyof typeof INSECT_LOOKS;
