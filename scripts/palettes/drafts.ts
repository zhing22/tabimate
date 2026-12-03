// art/palette-drafts.json (v3 Step 10): proposed palettes waiting for a person
// in the palette editor. Approving one moves it into palettes.json and the
// animal's curated.json entry; rejecting one keeps it from being proposed again.
import type { Palette } from '../../src/config/render.ts';

export interface PaletteDraft {
  readonly display: string;
  /** The sheet that draws it, so the review page can show the draft on it. */
  readonly archetype?: string;
  /** What it was made from, to judge it by. */
  readonly colours: readonly string[];
  readonly pattern?: readonly string[];
  readonly palette: Palette;
}

export interface PaletteDraftFile {
  readonly drafts: Readonly<Record<string, PaletteDraft>>;
  /** Animals a person turned down: never proposed again. */
  readonly rejected: readonly string[];
}

export const emptyDrafts = (): PaletteDraftFile => ({ drafts: {}, rejected: [] });

/** The file after a decision: an approved or rejected draft leaves, a rejection is remembered. */
export function decide(file: PaletteDraftFile, id: string, approved: boolean): PaletteDraftFile {
  const drafts = Object.fromEntries(Object.entries(file.drafts).filter(([key]) => key !== id));
  const rejected = approved || file.rejected.includes(id) ? file.rejected : [...file.rejected, id];
  return { drafts, rejected };
}
