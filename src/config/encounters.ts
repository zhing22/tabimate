// Wild encounters (v3 Step 9): after some prompts, a wild animal from the
// prompt just answered asks a 4-choice question; each right answer adds `step`
// to the day multiplier, up to `maxMultiplier` (the day total only: single
// answers still score at most 100). They replace the Sunday bonus quiz; an
// older day's quiz plays as encounters after its last prompt, with no animal.

export const ENCOUNTERS = {
  /** The prompts (1-based) an encounter follows. */
  after: [3, 5, 7],
  choices: 4,
  /** The wild animal's level on its prompt: EN (never the CR, which stays a surprise). */
  animalLevel: 4,
  questionMs: 10_000,
  /** With this much time left the question's ring turns urgent. */
  warnMs: 3_000,
  step: 0.1,
  maxMultiplier: 1.3,
  /** An explanation's length limit, in words. */
  explanationWords: 15,
  /** The wild animal's sprite scale on the battle view (the party's is UI_SPRITE_SCALE.lineup). */
  wildScale: 2,
  /** A wrong answer or a timeout shows the answer and explanation at least this long. */
  fleeMs: 2_000,
} as const;

/** The prompts an encounter follows: ENCOUNTERS.after, by its own name for imports. */
export const ENCOUNTER_AFTER: readonly number[] = ENCOUNTERS.after;
