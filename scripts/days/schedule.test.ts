import { describe, expect, it } from 'vitest';
import { SCHEDULE } from '../../src/config/days';
import { themeFor } from '../../src/config/themes';
import { planDays, suggestCr, type PlanPrompt } from './schedule';

const CATEGORIES = ['class', 'name', 'place', 'diet', 'body', 'colour', 'contradiction', 'culture'];
const LEVELS = ['easy', 'medium', 'hard'] as const;
/** A bank of 240 prompts over every category and difficulty; every third is water. */
const bank: PlanPrompt[] = Array.from({ length: 240 }, (_, i) => ({
  id: `p${i}`,
  category: CATEGORIES[i % CATEGORIES.length]!,
  difficulty: LEVELS[Math.floor(i / 8) % 3]!,
  tags: i % 3 === 0 ? ['water'] : [],
  answers: 500,
}));
const order = (p: PlanPrompt) => LEVELS.indexOf(p.difficulty);

describe('planDays', () => {
  const plans = planDays('2026-12-07', 14, bank, new Map());

  it('gives every day 7 prompts, easy first, mixed categories', () => {
    for (const plan of plans) {
      expect(plan.prompts).toHaveLength(7);
      const levels = plan.prompts.map(order);
      expect(levels).toEqual([...levels].sort((a, b) => a - b));
      expect(new Set(plan.prompts.map((p) => p.category)).size).toBeGreaterThanOrEqual(6);
    }
  });

  it('respects the weekday themes', () => {
    for (const plan of plans) {
      const theme = themeFor(plan.date)?.id;
      if (theme === 'fishy-friday')
        expect(plan.prompts.every((p) => p.tags.includes('water'))).toBe(true);
      if (theme === 'deep-dive')
        expect(plan.prompts.some((p) => p.difficulty === 'easy')).toBe(false);
      if (theme === 'myth-busting') {
        expect(
          plan.prompts.filter((p) => p.category === 'contradiction').length,
        ).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it(`never plans a prompt twice within ${SCHEDULE.reuseDays} days, counting days already played`, () => {
    const seen = plans.flatMap((p) => p.prompts.map((x) => x.id));
    expect(new Set(seen).size).toBe(seen.length);
    const used = new Map([['p0', ['2026-11-20']]]);
    const again = planDays('2026-12-07', 14, bank, used);
    expect(again.flatMap((p) => p.prompts.map((x) => x.id))).not.toContain('p0');
  });

  it('skips prompts with too few answers, and dates already planned', () => {
    const thin = bank.map((p) => (p.id === 'p1' ? { ...p, answers: SCHEDULE.minAnswers - 1 } : p));
    const out = planDays('2026-12-07', 3, thin, new Map(), new Set(['2026-12-08']));
    expect(out.map((p) => p.date)).toEqual(['2026-12-07', '2026-12-09']);
    expect(out.flatMap((p) => p.prompts.map((x) => x.id))).not.toContain('p1');
  });

  it('plans the same days from the same bank', () => {
    expect(planDays('2026-12-07', 7, bank, new Map())).toEqual(
      planDays('2026-12-07', 7, bank, new Map()),
    );
  });
});

describe('suggestCr', () => {
  it('picks a less-known species from the top 20% by popularity', () => {
    const species = Array.from({ length: 100 }, (_, i) => `s${i}`);
    const pick = suggestCr(species, 'seed')!;
    const rank = species.indexOf(pick);
    expect(rank).toBeGreaterThanOrEqual(10);
    expect(rank).toBeLessThan(20);
    expect(suggestCr(['only'], 'x')).toBe('only');
    expect(suggestCr([], 'x')).toBeNull();
  });
});
