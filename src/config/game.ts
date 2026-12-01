import { TOP_LEVEL } from './levels';

/** Zone whose wall clock decides when a new puzzle starts. */
export const TIMEZONE = 'Asia/Singapore';

/**
 * Local hour (0–23, in TIMEZONE) when a new puzzle starts. 12 = noon, so
 * 00:00–11:59 still belongs to the previous date's puzzle.
 */
export const RESET_HOUR = 12;

/** DateKey of puzzle #1. */
export const LAUNCH_DATE_KEY = '2026-11-06';

/**
 * First puzzle written under the v2 level rules (exactly one CR per prompt,
 * groups). Earlier puzzles were already played, so they keep their original
 * answers and levels; the validator only checks their shape.
 */
export const LEVEL_RULES_FROM = '2026-11-19';

/**
 * How many prompts a day has. The game plays however many prompts a puzzle
 * file has, so older 3-prompt days still play as written.
 */
export const PROMPTS_PER_DAY = 7;

/**
 * First day that must have exactly PROMPTS_PER_DAY prompts. Earlier files
 * (the 3-prompt MVP days) are only held to 1..MAX_PROMPTS_PER_PUZZLE.
 */
export const FULL_LENGTH_FROM = '2026-11-25';

/** Most prompts a puzzle file may have. */
export const MAX_PROMPTS_PER_PUZZLE = 7;

export const ROUND_TIME_MS = 25_000;

/**
 * A prompt's timer waits for the player: it starts when they first focus the
 * answer box, or after this long if they haven't (a phone upright shows the
 * prompt with the keyboard closed and "Tap to answer"). Where the box is
 * focused at once (landscape, desktop) it starts at once.
 */
export const ROUND_START_GRACE_MS = 3_000;

/** With this much of a round left (or less), the timer ring turns amber. */
export const TIMER_AMBER_MS = 10_000;

/** With this much of a round left (or less), the timer ring turns red and pulses gently. */
export const TIMER_WARN_MS = 5_000;

/**
 * The reveal's beats: a drum-roll (longer for rarer levels), the level badge
 * popping in, then the animal's name. A top-level (CR) find holds still for a
 * moment after its badge (the jackpot freeze), then flashes gold. The reveal
 * then stays up until the player taps Next (or presses Enter).
 */
export interface RevealTiming {
  /** Drum-roll before any level shows. */
  readonly suspenseMs: number;
  /** Extra drum-roll per level above 0, so a Critically Endangered find builds up most. */
  readonly perLevelMs: number;
  /** The badge's scale-and-overshoot pop. */
  readonly badgePopMs: number;
  /** From the badge appearing to the animal's name appearing. */
  readonly nameDelayMs: number;
  /** A top-level find: everything holds this long after the badge, before the gold flash. */
  readonly jackpotFreezeMs: number;
  /** The points count up from 0 over this long as the name shows (0 with reduced motion). */
  readonly countUpMs: number;
}

export const REVEAL_TIMING: RevealTiming = {
  suspenseMs: 600,
  perLevelMs: 150,
  badgePopMs: 420,
  nameDelayMs: 350,
  jackpotFreezeMs: 500,
  countUpMs: 400,
};

/** Everything happens at once: for tests, and anything that wants no ceremony. */
export const INSTANT_REVEAL: RevealTiming = {
  suspenseMs: 0,
  perLevelMs: 0,
  badgePopMs: 0,
  nameDelayMs: 0,
  jackpotFreezeMs: 0,
  countUpMs: 0,
};

/** How long the drum-roll lasts before a level's badge appears. The audio uses it too. */
export const revealBuildUpMs = (level: number, timing: RevealTiming = REVEAL_TIMING): number =>
  timing.suspenseMs + Math.max(0, level) * timing.perLevelMs;

/**
 * When the name shows (and the animal joins the party): after the badge, plus
 * the jackpot freeze for a top-level find. The reveal, the audio and the scene
 * all use this, so the moment lands together everywhere.
 */
export const revealNameMs = (level: number, timing: RevealTiming = REVEAL_TIMING): number =>
  revealBuildUpMs(level, timing) +
  timing.nameDelayMs +
  (level === TOP_LEVEL ? timing.jackpotFreezeMs : 0);

/**
 * Journey distance (native scene px) the player walks per point. A full day
 * (700 points) is a 5,600 px strip; the smallest gap between biome thresholds
 * (50 points, 400 px) still holds a whole border segment (BIOME_BORDER, 320 px)
 * plus some of the biome itself (checked in config.test.ts).
 */
export const DISTANCE_PER_POINT = 8;

/**
 * Longest guess the matcher reads; anything after is cut off. Also the input
 * box's maxlength, so every animal name (validated against it) can be typed.
 */
export const MAX_INPUT_LENGTH = 40;

/** Days of full run state kept in storage (history keeps scores for every day). */
export const RUNS_KEPT_DAYS = 7;

export interface MatcherConfig {
  /** Trigram similarity (0..1) the 'loose' strategy needs to accept a hit. */
  readonly minSimilarity: number;
  /**
   * Trigrams of three real letters (no padding or space) a guess must share with
   * a name for 'loose'. Stops "dog" -> "dolphin", which share only the word start.
   */
  readonly looseMinInnerGrams: number;
  /** Most Levenshtein edits the 'typo' strategy ever accepts. */
  readonly typoMaxDistance: number;
  /** Shortest guess and name 'typo' considers. */
  readonly typoMinLength: number;
  /**
   * Edits allowed as a share of the name's length, rounded down but at least 1,
   * so short names tolerate fewer: 4-6 letters get 1 edit, 7+ get 2 (the max).
   */
  readonly typoMaxShare: number;
  /** Shortest text 'partial' will treat as part of a name, in either direction. */
  readonly partialMinLength: number;
  /**
   * Least share (0..1) of the longer string the shorter must cover for 'partial',
   * so "sea" alone does not count as "sea otter".
   */
  readonly partialMinCoverage: number;
  /**
   * Big lists (v3 Step 7: a compiled prompt has thousands of answers). From this
   * many candidates the rules below tighten, so a vague guess finds no answer
   * rather than a random one of many.
   */
  readonly bigListFrom: number;
  /** 'partial' needs this many letters on a big list ("bea" fits hundreds of names). */
  readonly bigPartialMinLength: number;
  /** 'loose' needs this much more similarity for every tenfold past bigListFrom ... */
  readonly looseRisePerTenfold: number;
  /** ... up to this. */
  readonly looseMaxSimilarity: number;
  /**
   * On a big list, a typo, partial or loose suggestion whose runner-up is this
   * close in confidence is no suggestion: a coin flip between two animals helps
   * nobody. Not when a deliberate tie rule decided it (whole word, group).
   */
  readonly ambiguityMargin: number;
}

export const MATCHER_CONFIG = {
  // Low on purpose: matching is meant to be loose (see CLAUDE.md).
  minSimilarity: 0.3,
  looseMinInnerGrams: 2,
  typoMaxDistance: 2,
  typoMinLength: 4,
  typoMaxShare: 0.3,
  partialMinLength: 3,
  partialMinCoverage: 0.4,
  bigListFrom: 1000,
  bigPartialMinLength: 4,
  looseRisePerTenfold: 0.15,
  looseMaxSimilarity: 0.6,
  ambiguityMargin: 0.05,
} as const satisfies MatcherConfig;

/** The results screen's answer lists (ui/components/answerList.ts). */
export const RESULTS_LIST = {
  /** A search box appears when a prompt has more answers than this. */
  searchFrom: 20,
  /**
   * Past this many answers (v3 Step 7: a compiled prompt has thousands) the
   * list renders only the rows in view (components/virtualRows.ts) and pins the
   * player's own answer above it.
   */
  virtualFrom: 300,
  /** A closed row's height before it is measured, in px. */
  rowEstimatePx: 30,
  /** Rows rendered beyond each edge of the view, so a quick scroll shows no gap. */
  overscan: 12,
} as const;

/** The loading screen (ui/screens/loading.ts). */
export const LOADING = {
  /** Once shown, it stays at least this long, so it never just flickers. */
  minMs: 300,
  /** Longest it waits for today's sprites; slower ones arrive in-game (emoji until then). */
  spriteWaitMs: 4_000,
  /** The "Did you know?" line changes to another animal this often. */
  factMs: 5_000,
} as const;

/** Shown for a prompt that ended with no animal (time ran out): share text, history. */
export const MISS_EMOJI = '💨';
