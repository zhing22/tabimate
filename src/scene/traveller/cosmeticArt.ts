// What each achievement cosmetic adds to the traveller (v3 Step 11), on its
// layer (config/cosmetics.ts): a few pixels, with their own colour keys so
// they never clash with an outfit's.
import type { CosmeticId } from '@/config/cosmetics';
import type { Pixel } from './outfitArt';

export interface CosmeticArt {
  readonly pixels: readonly Pixel[];
  readonly colours: Readonly<Record<string, string>>;
}

export const COSMETIC_ART: Readonly<Record<CosmeticId, CosmeticArt>> = {
  // A gold star pinned on the hat's right side.
  'jackpot-star': {
    pixels: [
      [11, 2, 'G'],
      [10, 1, 'G'],
    ],
    colours: { G: '#fbf236' },
  },
  // A red feather standing up out of the hat.
  'trail-feather': {
    pixels: [
      [12, 0, 'F'],
      [13, 0, 'F'],
      [12, 1, 'F'],
    ],
    colours: { F: '#d95763' },
  },
  // A small badge on the chest.
  'friend-badge': {
    pixels: [
      [9, 11, 'B'],
      [10, 11, 'B'],
    ],
    colours: { B: '#5fcde4' },
  },
};
