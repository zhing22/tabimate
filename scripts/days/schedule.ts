// Planning days from the prompt bank (v3 Step 8, scripts/schedule-days.ts).
// Each day: PROMPTS_PER_DAY prompts in its difficulty mix, one per category
// where it can, easy first; the weekday's theme respected (SCHEDULE_THEMES);
// no prompt again within SCHEDULE.reuseDays. Seeded by the date, so the same
// bank gives the same plan. Pure.
import { SCHEDULE, SCHEDULE_THEMES, type PromptDifficulty } from '../../src/config/days.ts';
import { PROMPTS_PER_DAY } from '../../src/config/game.ts';
import { themeFor } from '../../src/config/themes.ts';
import { shiftKey } from '../../src/core/date.ts';
import { hashId } from '../../src/core/shard.ts';

export interface PlanPrompt {
  readonly id: string;
  readonly category: string;
  readonly difficulty: PromptDifficulty;
  readonly tags: readonly string[];
  /** Answers its rule reaches (uncapped). */
  readonly answers: number;
}

export interface DayPlan {
  readonly date: string;
  /** Easy first. */
  readonly prompts: readonly PlanPrompt[];
}

const ORDER: readonly PromptDifficulty[] = ['easy', 'medium', 'hard'];
const DAY_MS = 86_400_000;
const daysBetween = (a: string, b: string) => Math.abs(Date.parse(a) - Date.parse(b)) / DAY_MS;

/** A small seeded generator (mulberry32), so a date always plans the same day. */
export function seeded(seed: string): () => number {
  let s = hashId(seed);
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const shuffled = <T>(list: readonly T[], random: () => number): T[] =>
  list
    .map((item) => ({ item, key: random() }))
    .sort((a, b) => a.key - b.key)
    .map((x) => x.item);

/** Picks up to `count` of `from`, a category the day lacks first. */
function take(from: readonly PlanPrompt[], count: number, chosen: PlanPrompt[]) {
  for (; count > 0; count--) {
    // Asked again after every pick: a category is new only until one is taken.
    const open = from.filter((p) => !chosen.includes(p));
    const pick = open.find((p) => !chosen.some((c) => c.category === p.category)) ?? open[0];
    if (!pick) return;
    chosen.push(pick);
  }
}

/** One day's prompts from those it may use. */
export function planDay(date: string, pool: readonly PlanPrompt[]): PlanPrompt[] {
  const random = seeded(date);
  const rules = SCHEDULE_THEMES[themeFor(date)?.id ?? ''] ?? {};
  const fits = shuffled(rules.tag ? pool.filter((p) => p.tags.includes(rules.tag!)) : pool, random);
  const chosen: PlanPrompt[] = [];
  if (rules.categories) {
    const { from, count } = rules.categories;
    take(
      fits.filter((p) => from.includes(p.category)),
      count,
      chosen,
    );
  }
  const mix = rules.mix ?? SCHEDULE.mix;
  for (const level of ORDER) {
    const have = chosen.filter((p) => p.difficulty === level).length;
    take(
      fits.filter((p) => p.difficulty === level),
      mix[level] - have,
      chosen,
    );
  }
  take(fits, PROMPTS_PER_DAY - chosen.length, chosen); // a short bank: anything left
  return chosen
    .slice(0, PROMPTS_PER_DAY)
    .sort((a, b) => ORDER.indexOf(a.difficulty) - ORDER.indexOf(b.difficulty));
}

/**
 * `days` days from `from`, skipping dates in `skip` (already planned). `used`
 * holds every date each prompt was or will be played.
 */
export function planDays(
  from: string,
  days: number,
  prompts: readonly PlanPrompt[],
  used: ReadonlyMap<string, readonly string[]>,
  skip: ReadonlySet<string> = new Set(),
): DayPlan[] {
  const dates = new Map([...used].map(([id, list]) => [id, [...list]]));
  const plans: DayPlan[] = [];
  for (let i = 0; i < days; i++) {
    const date = shiftKey(from, i);
    if (skip.has(date)) continue;
    const pool = prompts.filter(
      (p) =>
        p.answers >= SCHEDULE.minAnswers &&
        (dates.get(p.id) ?? []).every((d) => daysBetween(d, date) >= SCHEDULE.reuseDays),
    );
    const chosen = planDay(date, pool);
    for (const p of chosen) dates.set(p.id, [...(dates.get(p.id) ?? []), date]);
    plans.push({ date, prompts: chosen });
  }
  return plans;
}

/**
 * The suggested CR: a species ranked within SCHEDULE.crBand of the prompt's
 * species by popularity (most popular first), seeded; never a group.
 */
export function suggestCr(speciesByPopularity: readonly string[], seed: string): string | null {
  const n = speciesByPopularity.length;
  if (n === 0) return null;
  const [low, high] = SCHEDULE.crBand;
  const from = Math.min(n - 1, Math.floor(n * low));
  const to = Math.max(from + 1, Math.ceil(n * high));
  return speciesByPopularity[from + Math.floor(seeded(seed)() * (to - from))] ?? null;
}
