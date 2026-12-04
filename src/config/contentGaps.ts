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
  path: 'db/gap-report.md',
  /** The prompts' table lists every prompt; the class table this many classes, the most possible first. */
  classColumns: 8,
} as const;
