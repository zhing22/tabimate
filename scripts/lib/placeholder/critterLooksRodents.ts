// Rodents' looks (critterLooks.ts): mice, rats, hamsters, guinea pigs,
// squirrels, marmots, chinchillas, mole-rats, beavers, porcupines, capybaras.
import type { CritterLook, CritterLookName } from './critterLooks.ts';

const RODENT = { legs: 1, head: 3, snout: 1, belly: true } as const;

export const RODENT_LOOKS = {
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
} satisfies Partial<Record<CritterLookName, CritterLook>>;
