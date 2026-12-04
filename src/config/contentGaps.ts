// The answer-gap report (v4 Step 1, npm run content:gaps): where it is written
// and the popularity bands its summary splits possible answers by.

/** Bands by popularity rank over every animal in the database (pageviews, then sitelinks). */
export const GAP_BANDS = [
  { label: 'top 1k', upTo: 1_000 },
  { label: '1k-5k', upTo: 5_000 },
  { label: '5k-20k', upTo: 20_000 },
  { label: 'rest', upTo: Infinity },
] as const;
export type GapBand = (typeof GAP_BANDS)[number]['label'];

export const GAP_REPORT = {
  /** Generated, and committed like the database build's other reports. */
  path: 'db/gap-report.md',
  /** The class table shows this many classes, the most possible answers first. */
  classColumns: 8,
  /** The class column for an animal with no class trait. */
  noClass: 'no class',
  /** The band for an animal without a popularity rank: the last one. */
  unrankedBand: GAP_BANDS[GAP_BANDS.length - 1]!.label,
  /** Prompts listed under "accepted by default", most first. */
  byDefaultRows: 50,
} as const;
