// The small marsupials that walk (critterLooks.ts): the Tasmanian devil's
// white chest band, the opossum's white face and bare tail, the wombat's
// big bare nose and no tail, the sugar glider's stripe and gliding fold, the
// quokka sitting up with its smile, the numbat's white bands and eye stripe.
import type { CritterLook, CritterLookName } from './critterLooks.ts';

export const MARSUPIAL_LOOKS = {
  'tasmanian-devil': {
    body: [5, 3.5],
    legs: 2,
    head: 3.5,
    snout: 1,
    ears: 'big',
    tail: 'stub',
    coat: 'chest-band',
    belly: false,
  },
  opossum: {
    body: [4.5, 3],
    legs: 2,
    head: 2.5,
    snout: 2,
    ears: 'dark-round',
    tail: 'scaly',
    coat: 'pale-face',
    belly: false,
  },
  wombat: {
    body: [5.5, 3.5],
    legs: 1,
    head: 3.5,
    snout: 1,
    ears: 'small',
    tail: 'none',
    coat: 'big-nose',
    belly: false,
  },
  'sugar-glider': {
    body: [4, 2.5],
    legs: 2,
    head: 3,
    snout: 1,
    ears: 'big',
    tail: 'dark-tip',
    coat: 'glider',
    eye: 'big',
  },
  quokka: {
    body: [3, 4.5],
    legs: 1,
    head: 3.5,
    snout: 1,
    ears: 'round',
    tail: 'stub',
    upright: true,
    belly: true,
    coat: 'smile',
  },
  numbat: {
    body: [5, 2.5],
    legs: 2,
    head: 2.5,
    snout: 2,
    ears: 'pointy',
    tail: 'bushy',
    coat: 'numbat',
    belly: true,
  },
} satisfies Partial<Record<CritterLookName, CritterLook>>;
