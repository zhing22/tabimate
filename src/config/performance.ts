// Performance budgets (v3 decisions in CLAUDE.md), checked by npm run build
// and npm run check (scripts/check-bundle.ts), in gzipped KB.

export const BUNDLE_BUDGET = {
  /** The entry chunk: the JavaScript index.html runs first. */
  entryKb: 60,
  /**
   * All JavaScript a first visit runs before the start screen: the entry,
   * what it imports, and the chunks it imports at once (eagerChunks).
   */
  initialKb: 140,
  /**
   * Loaded with import() but at once, as the loading screen shows (the live
   * scene: main.ts preloadScene; the still): they count as initial.
   */
  eagerChunks: ['src/wiring/sceneParts.ts', 'src/wiring/stillParts.ts'],
  /** The loading kit's PNG (config/loadingKit.ts), inlined into index.html: not gzipped, KB. */
  loadingKitKb: 4,
  /**
   * The largest name-prefix file (public/data/names/, v3 Step 7), gzipped KB:
   * one is fetched after a wrong guess. The compiler splits a bigger one by one
   * more letter; npm run build checks what it wrote.
   */
  namesShardKb: 30,
  /** Sprite atlases (v3 Step 10): at most this many images, and this many KB of art in all, raw. */
  atlasCount: 8,
  artKb: 512,
} as const;

/**
 * Matching against a compiled prompt (v3 Step 7): the average time per guess
 * with MATCH_BUDGET.candidates answers, in ms, checked by the matcher's
 * benchmark test. CI machines are slower and shared, so there it is allowed
 * ciFactor times as long.
 */
export const MATCH_BUDGET = {
  candidates: 10_000,
  guesses: 1_000,
  msPerGuess: 15,
  ciFactor: 4,
} as const;

/**
 * Reopening the Field Journal (v3 Step 10): this many portraits already kept
 * (Cache Storage) must all be ready within reopenMs, checked by
 * scene/sprites/portraitCache.test.ts.
 */
export const PORTRAIT_BUDGET = {
  animals: 200,
  reopenMs: 300,
  /** A portrait job the recolour worker leaves unanswered this long moves to the main thread. */
  workerTimeoutMs: 5_000,
} as const;
