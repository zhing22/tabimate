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
