// Small mammals' looks (critter.ts), one per archetype: the body, head and
// what sets each apart (art/README.md: cute, slim, every species its own).
// A species within a look differs by its palette (palettes.json).
import type { Key } from './grid.ts';

export type EarKind = 'round' | 'big' | 'small' | 'tuft' | 'pointy' | 'tiny' | 'none';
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
  | 'eye-patches';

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
  | 'red-panda';

const RODENT = { legs: 1, head: 3, snout: 1, belly: true } as const;

export const CRITTER_LOOKS: Readonly<Record<CritterLookName, CritterLook>> = {
  mouse: { ...RODENT, body: [3.5, 2.5], ears: 'big', tail: 'thin' },
  rat: { ...RODENT, body: [4.5, 3], snout: 2, ears: 'round', tail: 'scaly' },
  hamster: {
    ...RODENT,
    body: [4, 3.5],
    head: 3.5,
    snout: 0,
    ears: 'small',
    tail: 'none',
    coat: 'cheeks',
  },
  'guinea-pig': { ...RODENT, body: [5.5, 3.5], ears: 'small', tail: 'none', coat: 'patches' },
  squirrel: { ...RODENT, body: [4, 3], legs: 2, ears: 'tuft', tail: 'bushy' },
  'flying-squirrel': {
    ...RODENT,
    body: [4, 2.5],
    legs: 2,
    ears: 'small',
    tail: 'flat',
    coat: 'membrane',
    eye: 'big',
  },
  marmot: { ...RODENT, body: [3, 4.5], head: 3, ears: 'small', tail: 'dark-tip', upright: true },
  chinchilla: { ...RODENT, body: [4, 3.5], ears: 'big', tail: 'fluffy', eye: 'big' },
  'mole-rat': {
    ...RODENT,
    body: [5.5, 2.5],
    head: 2.5,
    ears: 'none',
    tail: 'stub',
    coat: 'wrinkles',
    belly: false,
    teeth: true,
    eye: 'tiny',
  },
  beaver: {
    ...RODENT,
    body: [5, 4],
    head: 3.5,
    ears: 'tiny',
    tail: 'paddle',
    belly: false,
    teeth: true,
  },
  porcupine: {
    ...RODENT,
    body: [6, 4.5],
    ears: 'tiny',
    tail: 'stub',
    coat: 'quills',
    belly: false,
  },
  capybara: { ...RODENT, body: [7, 4.5], legs: 3, head: 3.5, snout: 2, ears: 'tiny', tail: 'none' },
  hedgehog: {
    headLow: true,
    body: [5, 3.5],
    legs: 1,
    head: 2.5,
    snout: 2,
    ears: 'small',
    tail: 'none',
    coat: 'spines',
  },
  pangolin: {
    headLow: true,
    body: [5, 4],
    legs: 1,
    head: 2.5,
    snout: 1,
    ears: 'none',
    tail: 'scaled',
    coat: 'scales',
  },
  armadillo: {
    headLow: true,
    body: [5, 4],
    legs: 1,
    head: 2,
    snout: 2,
    ears: 'pointy',
    tail: 'banded',
    coat: 'bands',
  },
  meerkat: {
    body: [2.5, 5],
    legs: 1,
    head: 3,
    snout: 1,
    ears: 'tiny',
    tail: 'dark-tip',
    upright: true,
    belly: true,
    coat: 'eye-patches',
  },
  weasel: { body: [6, 2], legs: 2, head: 2.5, snout: 1, ears: 'small', tail: 'long', belly: true },
  badger: {
    body: [6, 3.5],
    legs: 2,
    head: 3,
    snout: 2,
    ears: 'small',
    tail: 'stub',
    coat: 'badger',
    legKey: 'o',
    belly: false,
  },
  'honey-badger': {
    body: [6, 3.5],
    legs: 2,
    head: 3,
    snout: 1,
    ears: 'tiny',
    tail: 'stub',
    coat: 'cape',
  },
  raccoon: {
    body: [5, 4],
    legs: 2,
    rings: 'o',
    head: 3,
    snout: 1,
    ears: 'pointy',
    tail: 'ringed',
    coat: 'mask',
    belly: true,
  },
  'red-panda': {
    body: [5, 3.5],
    legs: 2,
    rings: 's',
    head: 3,
    snout: 1,
    ears: 'pointy',
    tail: 'ringed',
    coat: 'red-panda',
    legKey: 'o',
  },
};
