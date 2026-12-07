// Lizard looks (lizard.ts), one per archetype: the body, head, tail and what
// sets each apart (art/README.md: cute, every species its own). Iguanas,
// monitors and the rest (lizardLooksBig.ts), chameleons and geckos
// (lizardLooksSmall.ts), crocodiles (lizardLooksCrocs.ts) and salamanders
// (lizardLooksSalamanders.ts); a species' colours are in palettes.json.
import type { Grid, Key } from './grid.ts';
import { BIG_LIZARD_LOOKS } from './lizardLooksBig.ts';
import { SMALL_LIZARD_LOOKS } from './lizardLooksSmall.ts';
import { CROCODILE_LOOKS } from './lizardLooksCrocs.ts';
import { SALAMANDER_LOOKS } from './lizardLooksSalamanders.ts';

/** Where a frame's parts go: the body centre and radii, the head, the nose's x. */
export interface LizardFrame {
  readonly ground: number;
  readonly phase: number;
  /** The legs' step this frame (-1, 0, 1). */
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

export type LizardMark = (g: Grid, f: LizardFrame) => void;

export type LizardTail = 'long' | 'curl' | 'fat';

export interface LizardLook {
  /** Body radii (px), and how high the legs hold it. */
  readonly body: readonly [rx: number, ry: number];
  readonly legs: number;
  /** Head radius, the snout past it, and how far the head rises over the back. */
  readonly head: number;
  readonly snout: number;
  /** The snout's half height (a gharial's is thin), else from the head. */
  readonly snoutHigh?: number;
  readonly raise?: number;
  readonly eye?: 'cute' | 'tiny';
  readonly tail: LizardTail;
  /** Bands across the tail, every other pixel. */
  readonly tailBands?: Key;
  /** The near legs' and toes' colours. */
  readonly legKey?: Key;
  readonly toes?: Key;
  readonly blush?: boolean;
  /** A pale belly (the highlight), on by default. */
  readonly belly?: boolean;
  /** Marks on the body (before the head), on the face (before the eye), and over it all. */
  readonly marks?: readonly LizardMark[];
  readonly face?: readonly LizardMark[];
  readonly top?: readonly LizardMark[];
}

export const LIZARD_LOOKS = {
  ...BIG_LIZARD_LOOKS,
  ...SMALL_LIZARD_LOOKS,
  ...CROCODILE_LOOKS,
  ...SALAMANDER_LOOKS,
} as const satisfies Record<string, LizardLook>;

export type LizardLookName = keyof typeof LIZARD_LOOKS;
