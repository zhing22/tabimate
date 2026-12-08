// The dev-only Animal atlas (dev/animals.html): every database animal with its
// sprite. The catalogue it reads is built by npm run art:catalogue (and at the
// end of db:build) into art/, never deployed; flags a person sets are saved
// through the dev server's art API.

/** Where each animal's sprite comes from. */
export const SPRITE_SOURCES = ['bespoke', 'family', 'class'] as const;
export type SpriteSourceKind = (typeof SPRITE_SOURCES)[number];

/** Where each animal's colours come from. */
export const PALETTE_SOURCES = ['own', 'draft', 'seeded', 'none'] as const;
export type PaletteSourceKind = (typeof PALETTE_SOURCES)[number];

/** What a person can flag on an animal. */
export const ANIMAL_FLAGS = ['own-sprite', 'wrong-archetype', 'palette-wrong'] as const;
export type AnimalFlag = (typeof ANIMAL_FLAGS)[number];

export const ANIMAL_ATLAS = {
  /** Built by scripts/art/catalogue.ts; git-ignored. */
  catalogue: 'art/catalogue.json',
  /** Flags set on the page: { [animal id]: { flags, note? } }. */
  review: 'art/animal-review.json',
  /** The cell's sprite at 1x, 2x or 3x; how wide and tall a cell is at each. */
  scales: [1, 2, 3],
  cell: { 1: [64, 52], 2: [72, 76], 3: [96, 100] } as Readonly<
    Record<number, readonly [number, number]>
  >,
  /** A header row's height when grouped by archetype. */
  headerPx: 32,
  /** Rows rendered beyond each edge of the view. */
  overscan: 3,
  /** Portraits being made at once; the rest wait, and are dropped if their cell leaves. */
  portraitsInFlight: 6,
  /** How long the URL waits after a change before it is rewritten. */
  urlDelayMs: 250,
  /** How long typing in the search box waits before filtering. */
  searchDelayMs: 120,
} as const;
