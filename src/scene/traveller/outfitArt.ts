// The traveller's outfit and hat layers (v3 Step 11), one per outfit in
// config/outfits.ts. A hat is the top HAT_ROWS rows of the 16 x 24 frame; an
// outfit recolours the body's clothes (c coat, d trousers, p pack, k boots)
// and may add a few pixels of detail. One character per pixel, '.' clear.
import type { OutfitId } from '@/config/outfits';

export const HAT_ROWS = 5;

/** A pixel added on top of a layer: x, y and its colour key. */
export type Pixel = readonly [x: number, y: number, key: string];

export interface OutfitArt {
  /** The top HAT_ROWS rows, 16 wide. */
  readonly hat: readonly string[];
  /** Colours for the hat's keys and the body's clothes. */
  readonly colours: Readonly<Record<string, string>>;
  /** Details over the body (a harness, a fur trim), the same on every frame. */
  readonly details?: readonly Pixel[];
}

// prettier-ignore
export const OUTFIT_ART: Readonly<Record<OutfitId, OutfitArt>> = {
  'town-cap': {
    hat: ['.....oooooo.....', '....ohhhhhho....', '..oooooooooooo..', '..obbbbbbbbbbo..', '..oooooooooooo..'],
    colours: { h: '#8f563b', b: '#d9a066' },
  },
  'sun-hat': {
    hat: ['.....oooooo.....', '....ohhhhhho....', '.oooobbbbbboooo.', 'ohhhhhhhhhhhhhho', '.oooooooooooooo.'],
    colours: { h: '#e8c170', b: '#df7126', c: '#99e550', d: '#8f563b' },
  },
  ranger: {
    hat: ['......oooo......', '.....ohhhho.....', '....ohhbbhho....', '.oooooooooooooo.', '.ohhhhhhhhhhhho.'],
    colours: { h: '#8f563b', b: '#d95763', c: '#4b692f', d: '#323c39', p: '#663931' },
    details: [[8, 10, 'b'], [8, 11, 'b']],
  },
  'climbing-gear': {
    hat: ['.....oooooo.....', '....ohhhhhhoo...', '...ohhhhhhhhbo..', '...ohhhhhhhhho..', '...ooooooooooo..'],
    colours: { h: '#df7126', b: '#fbf236', c: '#d95763', d: '#45283c', p: '#ac3232', y: '#fbf236' },
    details: [[6, 15, 'y'], [7, 15, 'y'], [8, 15, 'y'], [9, 15, 'y'], [10, 15, 'y'], [11, 15, 'y'], [7, 9, 'y'], [8, 10, 'y']],
  },
  poncho: {
    hat: ['.....oooooo.....', '....ohhhhhho....', '...ohhhhhhhho...', '...ohhhhhhhho...', '...ohoooooooho..'],
    colours: { h: '#fbf236', c: '#fbf236', d: '#d9a066', k: '#4b692f', p: '#df7126' },
    details: [[5, 16, 'c'], [6, 16, 'c'], [11, 16, 'c'], [12, 16, 'c']],
  },
  waders: {
    hat: ['................', '.....oooooo.....', '....ohhhhhho....', '...obbbbbbbbo...', '...oooooooooo...'],
    colours: { h: '#a08662', b: '#6a5a44', c: '#76428a', d: '#4b692f', k: '#323c39' },
  },
  parka: {
    hat: ['.....oooooo.....', '....ohhhhhho....', '...ohwwwwwwho...', '...owhhhhhhwo...', '...owoooooowo...'],
    colours: { h: '#d95763', w: '#ffffff', c: '#d95763', d: '#45283c', k: '#222034' },
    details: [[6, 15, 'w'], [7, 15, 'w'], [8, 15, 'w'], [9, 15, 'w'], [10, 15, 'w'], [11, 15, 'w']],
  },
};
