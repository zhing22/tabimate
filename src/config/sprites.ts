// Sprite colouring and the art to-do list (scripts/sprite-coverage.ts).

/**
 * A group answer ("penguin") is drawn as its representative species in plainer
 * colours: palettes.json's "<palette>-plain" if there is one, otherwise the
 * representative's palette with its saturation scaled by this much (outline
 * and eyes kept).
 */
export const PLAIN_PALETTE = { suffix: '-plain', saturation: 0.35 } as const;

/**
 * How much a puzzle day counts in the sprite coverage report: today and
 * upcoming days fully, older days halving every halfLifeDays (what players
 * saw lately still matters, last month's much less).
 */
export const COVERAGE = { halfLifeDays: 14, top: 20 } as const;

/** db/archetype-report.md: how many unmapped orders and families it lists. */
export const ARCHETYPE_REPORT = { top: 50 } as const;

/** art/todo.md (npm run sprite-coverage): how many species to draw next it lists. */
export const ART_TODO = { top: 50, file: 'art/todo.md' } as const;

/**
 * The sprite review (v3 Step 10, /dev/sprites.html): each sheet approved or
 * marked as needing work, kept in `file`; the style guide shown beside it.
 */
export const SPRITE_REVIEW = {
  file: 'art/review.json',
  styleGuide: 'art/README.md',
  statuses: ['approved', 'needs-work'],
} as const;
export type ReviewStatus = (typeof SPRITE_REVIEW.statuses)[number];

/**
 * Finished portraits kept in Cache Storage (v3 Step 10,
 * scene/sprites/portraitCache.ts); a new name drops every old entry. After the
 * results, the `prefetch` most recent finds are made in idle time, so the
 * Journal opens with their portraits ready.
 */
export const PORTRAIT_CACHE = {
  name: 'portraits-v1',
  prefix: '/__portraits/',
  prefetch: 40,
  /** Without requestIdleCallback (Safari), the gap between two prefetched portraits. */
  idleFallbackMs: 50,
} as const;
