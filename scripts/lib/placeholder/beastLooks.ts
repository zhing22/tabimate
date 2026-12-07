// Bigger mammals' looks (beast.ts), one per archetype: the body, head and
// what sets each apart (art/README.md: cute, every species its own). Cats and
// dogs (beastLooksCarnivores.ts), heavy hoofed animals (beastLooksHoofed.ts),
// long-legged browsers (beastLooksBrowsers.ts), the rest (beastLooksOthers.ts),
// and the big ones: big cats, wolves and foxes, horses, zebras and the
// giraffe, deer, antelopes, camels, rhinos, the hippo and tapirs
// (beastLooksBigCats.ts, beastLooksCanines.ts, beastLooksZebras.ts,
// beastLooksDeer.ts, beastLooksAntelopes.ts, beastLooksGiants.ts) and true
// seals (beastLooksSeals.ts); a species'
// colours are in palettes.json.
import type { Grid, Key } from './grid.ts';
import { ANTELOPE_LOOKS } from './beastLooksAntelopes.ts';
import { BIG_CAT_LOOKS } from './beastLooksBigCats.ts';
import { BROWSER_LOOKS } from './beastLooksBrowsers.ts';
import { CANINE_LOOKS } from './beastLooksCanines.ts';
import { DEER_LOOKS } from './beastLooksDeer.ts';
import { GIANT_LOOKS } from './beastLooksGiants.ts';
import { SEAL_LOOKS } from './beastLooksSeals.ts';
import { ZEBRA_LOOKS } from './beastLooksZebras.ts';
import { CARNIVORE_LOOKS } from './beastLooksCarnivores.ts';
import { HOOFED_LOOKS } from './beastLooksHoofed.ts';
import { OTHER_BEAST_LOOKS } from './beastLooksOthers.ts';

/** Where a frame's parts go: the body centre and radii, the head, the nose's x. */
export interface BeastFrame {
  readonly ground: number;
  readonly phase: number;
  /** The legs' swing this frame (-1, 0, 1). */
  readonly s: number;
  readonly bx: number;
  readonly by: number;
  readonly rx: number;
  readonly ry: number;
  readonly hx: number;
  readonly hy: number;
  readonly r: number;
  readonly tip: number;
}

/** A mark a look adds: spots, stripes, horns, a mane... */
export type Mark = (g: Grid, f: BeastFrame) => void;

export type BeastEar =
  'cat' | 'tuft' | 'huge' | 'wide' | 'round' | 'pointy' | 'banana' | 'side' | 'long' | 'none';
export type BeastTail =
  | 'cat'
  | 'dark-tip'
  | 'ringed'
  | 'bob'
  | 'bushy'
  | 'brush'
  | 'tuft'
  | 'stiff'
  | 'fluffy'
  | 'thick'
  | 'stub'
  | 'fox'
  | 'fox-dark'
  | 'plume'
  | 'flag'
  | 'none';

export interface BeastLook {
  /** On four legs (the default), or propped on front flippers. */
  readonly stance?: 'four' | 'flipper';
  /** Body radii (px), and leg length under it. */
  readonly body: readonly [rx: number, ry: number];
  readonly legs: number;
  /** Leg width in px (2 by default; 1 for slim hooves). */
  readonly legWidth?: number;
  /** The near legs' colour, and their lower part's (socks, hooves). */
  readonly legKey?: Key;
  readonly socks?: readonly [k: Key, rows: number];
  /** How far the head rises over the back on a neck. */
  readonly neck?: number;
  readonly neckWidth?: number;
  /** Head radius, the snout past it, its height and colour, and the nose. */
  readonly head: number;
  readonly snout: number;
  readonly snoutHigh?: number;
  readonly muzzle?: Key;
  readonly nose?: Key;
  readonly noseY?: number;
  /** Sets the body further back from the head (gap) and the head lower (drop). */
  readonly headShift?: readonly [gap: number, drop: number];
  readonly ears: BeastEar;
  /** The ear's inside: pink by default. */
  readonly earInside?: Key;
  readonly tail: BeastTail;
  /** A pale belly (the highlight); off where the highlight is used for something else. */
  readonly belly?: boolean;
  readonly blush?: boolean;
  /** Marks on the body (before the head), on the face (before the eye), and on top of it all. */
  readonly marks?: readonly Mark[];
  readonly face?: readonly Mark[];
  readonly top?: readonly Mark[];
}

export const BEAST_LOOKS = {
  ...CARNIVORE_LOOKS,
  ...HOOFED_LOOKS,
  ...BROWSER_LOOKS,
  ...OTHER_BEAST_LOOKS,
  ...BIG_CAT_LOOKS,
  ...CANINE_LOOKS,
  ...ZEBRA_LOOKS,
  ...DEER_LOOKS,
  ...ANTELOPE_LOOKS,
  ...GIANT_LOOKS,
  ...SEAL_LOOKS,
} as const satisfies Record<string, BeastLook>;

export type BeastLookName = keyof typeof BEAST_LOOKS;
