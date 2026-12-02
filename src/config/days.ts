// v3 day bundles (v3 Step 6): prompts are rules over the animal database
// (db/prompts/), compiled per day by npm run puzzles:compile into one file the
// game loads, public/data/days/{date}.json. Days before V3_FROM keep playing
// from public/data/puzzles/ with animals.json.
import type { AnswerLevel } from './levels';

/** The first day played from a compiled bundle. */
export const V3_FROM = '2026-12-02';

/**
 * Default levels by popularity rank within a prompt (core/autoLevels.ts):
 * every group is `group`; species, most popular first, take each band's
 * share in turn, and the rest are `rest`. CR is always hand-picked.
 */
export const AUTO_LEVELS: {
  readonly group: AnswerLevel;
  readonly bands: readonly { readonly level: AnswerLevel; readonly share: number }[];
  readonly rest: AnswerLevel;
} = {
  group: 1,
  bands: [
    { level: 1, share: 0.03 },
    { level: 2, share: 0.12 },
    { level: 3, share: 0.35 },
  ],
  rest: 4,
};

/**
 * At most this many species per prompt, the best known kept (groups, includes
 * and the CR always stay): "can fly" matches 33,000 animals, and every answer costs
 * about 50 bytes of the day's download. An animal past the cap is not on that
 * day's list, like one the database doesn't know.
 */
export const PROMPT_MAX_ANSWERS = 2500;

/**
 * Groups rarely carry traits like continent themselves, so a group is also an
 * answer when at least `share` of its species that have the data match the
 * rule (and at least `minKnown` of them do): "antelope" lives in Africa. Never
 * for a rule reading `notInferred` traits: most rhinoceros species on record
 * are fossils, but "rhinoceros" is no answer to "an extinct animal".
 */
export const GROUP_ANSWERS: {
  readonly share: number;
  readonly minKnown: number;
  readonly notInferred: readonly string[];
} = { share: 0.5, minKnown: 3, notInferred: ['extinct'] };

/** Hand-set levels in a prompt or day source run 1 to this; the CR is picked separately. */
export const MAX_OVERRIDE_LEVEL: AnswerLevel = 4;

/** How hard a prompt source says it is (db/prompts/), for planning a day. */
export const PROMPT_DIFFICULTIES = ['easy', 'medium', 'hard'] as const;
export type PromptDifficulty = (typeof PROMPT_DIFFICULTIES)[number];

/** The compiler warns when a day's bundle is bigger than this, gzipped. */
export const DAY_BUNDLE_WARN_GZIP_KB = 250;

/**
 * Animals outside today's bundle (Journal, History) come from name shards,
 * public/data/animals/{n}.json, by a hash of the id (core/shard.ts): about
 * 500 animals each. Changing the count moves every animal, so rebuild them all.
 */
export const ANIMAL_SHARD_COUNT = 160;

/** The hand-curated animals the Journal lists (silhouettes and set totals). */
export const CATALOGUE_FILE = 'data/animals.json';

/**
 * How long a finished run waits for the animal directory (the catalogue and
 * shards, for the Journal's sets and achievements) before recording the run
 * with what it has: a slow network must not hold back the results.
 */
export const DIRECTORY_WAIT_MS = 3000;

/**
 * A prompt that can't reach this many answers is specific (narrow by design);
 * the content report flags any other prompt under it (v3 Step 8).
 */
export const SPECIFIC_BELOW = 2000;

/** A new bank prompt's difficulty from its answer count, unless the bank sets one. */
export const BANK_DIFFICULTY = { easyFrom: 2000, mediumFrom: 300 } as const;

/**
 * The day scheduler (scripts/schedule-days.ts, v3 Step 8). A prompt is not
 * planned again within reuseDays, nor at all with fewer than minAnswers. Each
 * day takes its difficulty mix in order (easy first), one prompt per category
 * where the bank allows. The suggested CR is a species ranked within crBand of
 * the prompt's species by popularity (a less-known one from the top 20%).
 */
export const SCHEDULE = {
  reuseDays: 60,
  minAnswers: 10,
  crBand: [0.1, 0.2],
  mix: { easy: 3, medium: 2, hard: 2 },
} as const;

/** What a themed weekday wants of its prompts (by theme id, config/themes.ts). */
export const SCHEDULE_THEMES: Readonly<
  Record<
    string,
    {
      /** Every prompt carries this tag. */
      readonly tag?: string;
      /** Its difficulty mix instead of SCHEDULE.mix. */
      readonly mix?: Readonly<Record<PromptDifficulty, number>>;
      /** At least `count` prompts from these categories. */
      readonly categories?: { readonly from: readonly string[]; readonly count: number };
    }
  >
> = {
  'fishy-friday': { tag: 'water' },
  'deep-dive': { mix: { easy: 0, medium: 3, hard: 4 } },
  'myth-busting': { categories: { from: ['contradiction'], count: 2 } },
};
