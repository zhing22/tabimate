// Fish looks (finfish.ts), one per archetype: the body, fins, tail and what
// sets each apart (art/README.md: cute, every species its own). Reef and
// pond fish (finfishLooksReef.ts), open-water fish (finfishLooksOpen.ts) and
// the odd shapes (finfishLooksOdd.ts), dolphins and the sawfish
// (finfishLooksSea.ts), the cod, coelacanth and sea cows
// (finfishLooksMore.ts); a species' colours are in palettes.json.
import type { Grid, Key } from './grid.ts';
import { ODD_FISH_LOOKS } from './finfishLooksOdd.ts';
import { OPEN_FISH_LOOKS } from './finfishLooksOpen.ts';
import { REEF_FISH_LOOKS } from './finfishLooksReef.ts';
import { SEA_LOOKS } from './finfishLooksSea.ts';
import { MORE_FISH_LOOKS } from './finfishLooksMore.ts';

/** Where a frame's parts go: the body's centre and radii, the snout's x. */
export interface FinFrame {
  readonly phase: number;
  /** The tail's beat this frame (-1, 0, 1). */
  readonly wag: number;
  readonly cx: number;
  readonly cy: number;
  readonly rx: number;
  readonly ry: number;
  readonly tip: number;
}

/** A mark a look adds: bands, spots, a lure, a spark... */
export type FinMark = (g: Grid, f: FinFrame) => void;

export type FinTail =
  'fork' | 'fan' | 'crescent' | 'round' | 'frill' | 'flukes' | 'paddle' | 'none';
export type Dorsal =
  'small' | 'tall' | 'round' | 'spiky' | 'crescent' | 'double' | 'ridge' | 'none';
export type Mouth = 'smile' | 'teeth' | 'jaw' | 'gape' | 'frown' | 'tube' | 'whiskers';

export interface FinLook {
  /** Body radii (px). */
  readonly body: readonly [rx: number, ry: number];
  /** How far a sword or snout reaches past the body (the body moves back). */
  readonly bill?: number;
  /** Moves the whole fish up (-) or down. */
  readonly lift?: number;
  readonly tail: FinTail;
  readonly dorsal: Dorsal;
  /** A fin underneath, mirroring a tall dorsal (sunfish). */
  readonly anal?: boolean;
  readonly mouth?: Mouth;
  /** The fins' colour: base by default. */
  readonly finKey?: Key;
  /** A darker back (shadow) and a pale belly (highlight), on by default. */
  readonly back?: boolean;
  readonly belly?: boolean;
  readonly blush?: boolean;
  readonly eye?: 'cute' | 'tiny';
  /** A pale ring round the eye, so it shows on a dark fish. */
  readonly eyeRing?: Key;
  readonly eyeBack?: number;
  readonly eyeUp?: number;
  /** A body that isn't an oval (an eel's, a seadragon's). */
  readonly shape?: (g: Grid, f: FinFrame, look: FinLook) => void;
  /** Marks on the body (before the near fins and face), and over everything. */
  readonly marks?: readonly FinMark[];
  readonly top?: readonly FinMark[];
}

export const FINFISH_LOOKS = {
  ...REEF_FISH_LOOKS,
  ...OPEN_FISH_LOOKS,
  ...ODD_FISH_LOOKS,
  ...SEA_LOOKS,
  ...MORE_FISH_LOOKS,
} as const satisfies Record<string, FinLook>;

export type FinLookName = keyof typeof FINFISH_LOOKS;
