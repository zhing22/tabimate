import type { MatcherConfig } from '@/config/game';
import { gramOverlap, minSharedGrams, namesOfLength } from './gramIndex';
import { isBigList, loose } from './loose';
import { named, namedWithin, startingWith } from './matchIndex';
import { bestName, pickBest, type Scored } from './pick';
import { levenshtein } from './similarity';

import type { Candidate, Strategy, StrategyFn } from './types';

const SURE: Scored = { score: 1, confidence: 1 };

// Every strategy looks names up in the prompt's index (matchIndex.ts,
// gramIndex.ts) rather than scanning all its answers: a compiled prompt has thousands.

export const exact: StrategyFn = (input, candidates) =>
  pickBest(input, named(candidates, input.text), () => SURE);

// Aliases are names too, but a separate strategy lets results report "you said orca".
export const alias: StrategyFn = (input, candidates) =>
  pickBest(input, named(candidates, input.text, true), () => SURE);

/** Edits a name of this length tolerates: a share of it, at least 1, at most the max. */
export const typoAllowance = (nameLength: number, cfg: MatcherConfig): number =>
  Math.min(cfg.typoMaxDistance, Math.max(1, Math.floor(nameLength * cfg.typoMaxShare)));

export const typo: StrategyFn = (input, candidates, cfg) => {
  const text = input.text;
  if (text.length < cfg.typoMinLength) return null;
  const { names, shared, inputGramCount } = gramOverlap(candidates, text);
  const best = new Map<Candidate, Scored>();
  // Only names near the guess's length can be within reach.
  const near = namesOfLength(
    candidates,
    Math.max(cfg.typoMinLength, text.length - cfg.typoMaxDistance),
    text.length + cfg.typoMaxDistance,
  );
  for (const i of near) {
    const { candidate, name, gramCount } = names[i]!;
    const max = typoAllowance(name.length, cfg);
    if (Math.abs(name.length - text.length) > max) continue;
    // Cheap proof that the name is out of reach, before paying for Levenshtein.
    if (shared[i]! < minSharedGrams(inputGramCount, gramCount, max)) continue;
    const distance = levenshtein(text, name, max);
    if (distance > max) continue;
    const score = -distance;
    if (score > (best.get(candidate)?.score ?? Number.NEGATIVE_INFINITY)) {
      best.set(candidate, { score, confidence: 1 - distance / name.length });
    }
  }
  const runnerUp = isBigList(candidates, cfg);
  return pickBest(input, [...best.keys()], (c) => best.get(c) ?? null, { runnerUp });
};

/**
 * The input starts a word of a name ("plat" -> "platypus", "whale" -> "killer
 * whale"), or a whole name appears as words in the input ("a red fox"). Matching
 * only at word starts, with a minimum length and coverage, stops tiny guesses
 * like "er" from landing inside "tiger" for everyone, every day. On a big list
 * it takes more letters (bigPartialMinLength): "bea" fits hundreds of names.
 */
export const partial: StrategyFn = (input, candidates, cfg) => {
  const text = input.text;
  // A guess that is a group's whole name or alias goes to the group, never to a
  // more specific species whose name merely starts with it. (In the pipeline,
  // exact and alias catch this first; partial must hold the rule on its own.)
  const named_ = [...named(candidates, text), ...named(candidates, text, true)];
  const group = named_.find((c) => c.group);
  if (group) return { candidate: group, confidence: 1, tie: null };
  const big = isBigList(candidates, cfg);
  const minLength = big ? cfg.bigPartialMinLength : cfg.partialMinLength;
  const spacedText = ` ${text} `;
  const scoreName = (name: string): Scored | null => {
    const inName = text.length <= name.length;
    const short = inName ? text : name;
    const long = inName ? name : text;
    const coverage = short.length / long.length;
    if (short.length < minLength || coverage < cfg.partialMinCoverage) return null;
    const found = inName ? ` ${name}`.includes(` ${text}`) : spacedText.includes(` ${name} `);
    if (!found) return null;
    // Shortest matching name wins: "bear" should find "bear" before "polar bear".
    return { score: -name.length, confidence: coverage };
  };
  const pool = new Set([...startingWith(candidates, text), ...namedWithin(candidates, text)]);
  return pickBest(input, [...pool], (c) => bestName(c, scoreName), { runnerUp: big });
};

export { loose };

/** Tried in order; the first hit wins. Add or reorder entries here, not in the pipeline. */
export const STRATEGIES: readonly Strategy[] = [
  { id: 'exact', match: exact },
  { id: 'alias', match: alias },
  { id: 'typo', match: typo },
  { id: 'partial', match: partial },
  { id: 'loose', match: loose },
];
