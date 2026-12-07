// Monotremes and otters (critterLooks.ts): `monotreme` is the short-beaked
// echidna's pale spines and dark snout (and the echidna group's); the long-beaked
// echidna's long curved snout and darker coat, the platypus's duck bill and
// flat tail; `otter` is the Eurasian otter (and the otter group's), long and low with a thick tapering
// tail and a pale whiskered muzzle; the giant otter's cream throat blotch,
// the sea otter sitting up with a clam on its chest.
import type { CritterLook, CritterLookName } from './critterLooks.ts';

const ECHIDNA = {
  headLow: true,
  body: [5, 3.5],
  legs: 1,
  head: 2.5,
  snout: 2,
  ears: 'none',
  tail: 'none',
  coat: 'echidna',
  belly: false,
} as const;

const OTTER = {
  body: [6, 2],
  legs: 1,
  head: 2.5,
  snout: 1,
  ears: 'tiny',
  tail: 'otter',
  coat: 'otter',
  belly: false,
} as const;

export const WATER_LOOKS = {
  monotreme: ECHIDNA,
  'western-long-beaked-echidna': { ...ECHIDNA, snout: 3.5 },
  platypus: {
    body: [4, 2.5],
    legs: 1,
    head: 2.5,
    snout: 3,
    ears: 'none',
    tail: 'flat',
    coat: 'bill',
    belly: true,
  },
  otter: OTTER,
  'north-american-river-otter': { ...OTTER, body: [5.5, 2] },
  'giant-otter': { ...OTTER, body: [5.5, 2.5], head: 3, coat: 'throat-patch' },
  'sea-otter': {
    body: [3, 4.5],
    legs: 1,
    head: 3.5,
    snout: 1,
    ears: 'tiny',
    tail: 'stub',
    upright: true,
    coat: 'clam',
    belly: false,
  },
} satisfies Partial<Record<CritterLookName, CritterLook>>;
