import type { MatcherConfig } from '@/config/game';
import { gramOverlap } from './gramIndex';
import { pickBest } from './pick';
import type { Candidate, StrategyFn } from './types';

/** More candidates than MatcherConfig.bigListFrom: the big-list rules apply. */
export const isBigList = (candidates: readonly Candidate[], cfg: MatcherConfig): boolean =>
  candidates.length > cfg.bigListFrom;

/**
 * The similarity 'loose' needs: minSimilarity, rising by looseRisePerTenfold for
 * every tenfold past bigListFrom candidates (up to looseMaxSimilarity), so a
 * vague guess is not matched to whichever of thousands of names it half resembles.
 */
export function looseThreshold(count: number, cfg: MatcherConfig): number {
  if (count <= cfg.bigListFrom) return cfg.minSimilarity;
  const rise = cfg.looseRisePerTenfold * Math.log10(count / cfg.bigListFrom);
  return Math.min(cfg.looseMaxSimilarity, cfg.minSimilarity + rise);
}

/**
 * The name with the most trigrams in common, if similar enough (Dice
 * coefficient) and sharing at least cfg.looseMinInnerGrams real-letter trigrams,
 * so a shared first letter or two is never enough on its own.
 *
 * Some word of the guess must also begin the way some word of the name begins.
 * Otherwise a word buried inside a name wins: "bird" is in "hummingbird", but
 * someone typing "bird" did not mean a hummingbird.
 *
 * Only names sharing a trigram with the guess are visited (gramIndex.ts).
 */
export const loose: StrategyFn = (input, candidates, cfg) => {
  const overlap = gramOverlap(candidates, input.text);
  const { names, shared, sharedInner, inputGramCount } = overlap;
  const starts = input.text.split(' ').map((word) => ` ${word.slice(0, 2)}`);
  const best = new Map<Candidate, number>();
  for (const i of overlap.touched) {
    const { candidate, name, gramCount } = names[i]!;
    if (sharedInner[i]! < cfg.looseMinInnerGrams) continue;
    const spaced = ` ${name}`;
    if (!starts.some((start) => spaced.includes(start))) continue;
    const similarity = (2 * shared[i]!) / (inputGramCount + gramCount);
    if (similarity > (best.get(candidate) ?? -1)) best.set(candidate, similarity);
  }

  const threshold = looseThreshold(candidates.length, cfg);
  const scorer = (c: Candidate) => {
    const similarity = best.get(c);
    return similarity !== undefined && similarity >= threshold
      ? { score: similarity, confidence: similarity }
      : null;
  };
  return pickBest(input, [...best.keys()], scorer, { runnerUp: isBigList(candidates, cfg) });
};
