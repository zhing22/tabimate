// Small mammals' looks (critter.ts), one per archetype: the body, head and
// what sets each apart (art/README.md: cute, slim, every species its own).
// A species within a look differs by its palette (palettes.json).
import type { Key } from './grid.ts';
import { MARSUPIAL_LOOKS } from './critterLooksMarsupials.ts';
import { WATER_LOOKS } from './critterLooksWater.ts';
import { OTHER_LOOKS } from './critterLooksOthers.ts';
import { RODENT_LOOKS } from './critterLooksRodents.ts';

export type EarKind =
  'round' | 'big' | 'small' | 'tuft' | 'pointy' | 'tiny' | 'dark-round' | 'none';
export type TailKind =
  | 'thin'
  | 'scaly'
  | 'bushy'
  | 'flat'
  | 'fluffy'
  | 'paddle'
  | 'ringed'
  | 'scaled'
  | 'banded'
  | 'dark-tip'
  | 'long'
  | 'stub'
  | 'otter'
  | 'none';
export type CoatKind =
  | 'spines'
  | 'scales'
  | 'bands'
  | 'quills'
  | 'cape'
  | 'badger'
  | 'mask'
  | 'red-panda'
  | 'wrinkles'
  | 'cheeks'
  | 'patches'
  | 'membrane'
  | 'eye-patches'
  | 'chest-band'
  | 'pale-face'
  | 'side-band'
  | 'glider'
  | 'numbat'
  | 'smile'
  | 'big-nose'
  | 'echidna'
  | 'bill'
  | 'otter'
  | 'throat-patch'
  | 'clam';

export interface CritterLook {
  /** Body radii (px), and leg length under it. */
  readonly body: readonly [rx: number, ry: number];
  readonly legs: number;
  /** Head radius, and how far the snout reaches past it. */
  readonly head: number;
  readonly snout: number;
  readonly ears: EarKind;
  readonly tail: TailKind;
  readonly coat?: CoatKind;
  /** Sits up on its hind legs (meerkats, marmots). */
  readonly upright?: boolean;
  /** A pale belly (the highlight); off where the highlight is used for something else. */
  readonly belly?: boolean;
  /** Buck teeth under the nose, in the highlight (a beaver's are orange). */
  readonly teeth?: boolean;
  readonly eye?: 'cute' | 'big' | 'tiny';
  /** The near legs' colour: dark-legged badgers and red pandas. */
  readonly legKey?: Key;
  /** The head held low at the front, under a domed back (hedgehogs, pangolins, armadillos). */
  readonly headLow?: boolean;
  /** A ringed tail's rings. */
  readonly rings?: Key;
}

export type CritterLookName =
  | 'mouse'
  | 'rat'
  | 'hamster'
  | 'guinea-pig'
  | 'squirrel'
  | 'flying-squirrel'
  | 'marmot'
  | 'chinchilla'
  | 'mole-rat'
  | 'beaver'
  | 'porcupine'
  | 'capybara'
  | 'hedgehog'
  | 'pangolin'
  | 'armadillo'
  | 'meerkat'
  | 'weasel'
  | 'badger'
  | 'honey-badger'
  | 'raccoon'
  | 'red-panda'
  | 'tasmanian-devil'
  | 'opossum'
  | 'wolverine'
  | 'wombat'
  | 'sugar-glider'
  | 'quokka'
  | 'numbat'
  | 'monotreme'
  | 'western-long-beaked-echidna'
  | 'platypus'
  | 'otter'
  | 'north-american-river-otter'
  | 'giant-otter'
  | 'sea-otter';

/**
 * Every look, by name: rodents (critterLooksRodents.ts), marsupials
 * (critterLooksMarsupials.ts), monotremes and otters (critterLooksWater.ts)
 * and the rest (critterLooksOthers.ts).
 */
export const CRITTER_LOOKS: Readonly<Record<CritterLookName, CritterLook>> = {
  ...RODENT_LOOKS,
  ...OTHER_LOOKS,
  ...MARSUPIAL_LOOKS,
  ...WATER_LOOKS,
};
