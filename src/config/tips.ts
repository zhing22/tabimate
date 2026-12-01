// One-time tips (v3 Step 7): a line shown on the first prompt it fits, once
// ever (the save remembers it: SaveData.seenTips). A registry: a new tip is
// one more entry.

export interface TipDef {
  readonly id: string;
  readonly text: string;
  /** Whether a prompt is the kind the tip explains. */
  readonly fits: (prompt: { readonly category?: string | undefined }) => boolean;
}

/** The prompt category (db/prompts/) about real conservation status. */
export const CONSERVATION_CATEGORY = 'conservation';

export const TIPS: readonly TipDef[] = [
  {
    id: 'conservation-badges',
    text: "Badges show how rare your answer is, not the animal's real status.",
    fits: (prompt) => prompt.category === CONSERVATION_CATEGORY,
  },
];
