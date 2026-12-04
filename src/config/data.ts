// Game data files and how they are cached (v3 Step 3). No imports: the build
// (vite.config.ts and its plugins) reads this file too.

/**
 * Files that must come from the same build: the build writes one version
 * into each (scripts/vite/buildAssets.ts, as { dataVersion, data }), and the
 * loader (data/jsonLoader.ts) loads them together and refuses a mix (a slow
 * network can make the service worker answer some from its cache).
 */
export const VERSIONED_DATA_FILES = [
  'data/animals.json',
  'data/palettes.json',
  'data/master-palette.json',
  'assets/atlas/index.json',
] as const;

/**
 * The set a compiled day (v3 Step 6, from V3_FROM) loads with: its bundle
 * carries its own animals and palettes, so animals.json (the catalogue) is left
 * out and fetched only when the Journal needs it.
 */
export const DAY_BUNDLE_VERSIONED_FILES = [
  'data/palettes.json',
  'data/master-palette.json',
  'assets/atlas/index.json',
] as const;

/**
 * Sprite atlases (v3 Step 10): every sheet packed into a few images, grouped
 * by tier (a code-drawn placeholder, or bespoke art), each at most maxSize
 * square, with one index of where each sheet's frames are and its tags. The
 * build writes content-hashed atlases (scripts/vite/spriteAtlas.ts); the dev
 * server packs them from public/assets/sprites/ on request.
 */
export const ATLAS = {
  dir: 'assets/atlas',
  index: 'assets/atlas/index.json',
  maxSize: 2048,
  tiers: ['placeholder', 'bespoke'],
} as const;
export type SpriteTier = (typeof ATLAS.tiers)[number];

/** The key a versioned file's payload sits under, beside dataVersion. */
export const DATA_VERSION_KEY = 'dataVersion';

/**
 * A request with this query parameter skips the service worker's data rule
 * (straight to the network): the loader's second try after a version mix.
 */
export const FRESH_PARAM = 'fresh';

/** Seconds the service worker waits on the network for versioned data before using its cache. */
export const DATA_NETWORK_TIMEOUT_S = 3;

/** The early fetches index.html starts, keyed by URL (scripts/vite/earlyFetch.ts). */
export const EARLY_FETCH_GLOBAL = '__tabimateEarly';

/**
 * After a lazy chunk fails to load (a new version deployed mid-session: the
 * old chunks are gone), the page reloads once, and not again within this
 * long, so an offline failure can't loop (ui/newVersion.ts).
 */
export const NEW_VERSION_RELOAD_GUARD_MS = 30_000;

/**
 * Hex digits of content hash in a built atlas's name (placeholder-0.<hash>.png).
 * The build, the service worker's sprite rule and _headers' match all follow
 * it (scripts/lib/buildAssets.ts builds both patterns from it).
 */
export const SPRITE_HASH_LENGTH = 10;

/** How many entries the service worker keeps per runtime cache (vite.config.ts). */
export const RUNTIME_CACHE_ENTRIES = {
  /** Hashed atlases: a few per build, and older builds' until they expire. */
  sprites: 500,
  /** Days' puzzle, bonus and compiled bundle files. */
  days: 30,
  /** Name shards (data/animals/{n}.json, v3 Step 6): every one, with room to spare. */
  shards: 200,
  /** Name-prefix files (data/names/, v3 Step 7), fetched only after a wrong guess: the recent ones. */
  names: 60,
  /** Real scenery art (v3 Step 11): 7 biomes x 3 layers, 6 borders x 2, the landmarks, the manifest. */
  scenery: 60,
} as const;
