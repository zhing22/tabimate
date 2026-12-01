import { trigrams } from './similarity';
import type { Candidate } from './types';

export interface IndexedName {
  readonly candidate: Candidate;
  readonly name: string;
  readonly gramCount: number;
}

interface GramIndex {
  /** Every name of every candidate, flattened. */
  readonly names: readonly IndexedName[];
  /** Trigram -> positions in `names` of the names containing it. */
  readonly postings: ReadonlyMap<string, readonly number[]>;
  /** Name length -> positions in `names` of the names that long ('typo' only looks near the guess's). */
  readonly byLength: ReadonlyMap<number, readonly number[]>;
}

export interface GramOverlap {
  readonly names: readonly IndexedName[];
  /** shared[i] = trigrams names[i] has in common with the input. */
  readonly shared: Int32Array;
  /** Like shared, but counting only inner trigrams (see isInnerGram). */
  readonly sharedInner: Int32Array;
  readonly inputGramCount: number;
  /** Positions of the names sharing at least one trigram with the input: all a strategy need visit. */
  readonly touched: readonly number[];
}

/**
 * True for a trigram of three real characters. Padding and word-gap trigrams
 * ("  d", " do", "r w") only say where words start and end, so on their own
 * they make "dog" look like "dolphin".
 */
export const isInnerGram = (gram: string): boolean => !gram.includes(' ');

// Comparing a guess with every name one by one was the slowest part of matching,
// so each candidate list is indexed once and only names sharing a trigram are visited.
const indexes = new WeakMap<readonly Candidate[], GramIndex>();

function indexOf(candidates: readonly Candidate[]): GramIndex {
  const cached = indexes.get(candidates);
  if (cached) return cached;
  const names: IndexedName[] = [];
  const postings = new Map<string, number[]>();
  const byLength = new Map<number, number[]>();
  for (const candidate of candidates) {
    candidate.grams.forEach((grams, n) => {
      for (const gram of grams) {
        const list = postings.get(gram);
        if (list) list.push(names.length);
        else postings.set(gram, [names.length]);
      }
      const name = candidate.names[n] ?? '';
      const atLength = byLength.get(name.length);
      if (atLength) atLength.push(names.length);
      else byLength.set(name.length, [names.length]);
      names.push({ candidate, name, gramCount: grams.size });
    });
  }
  const index = { names, postings, byLength };
  indexes.set(candidates, index);
  return index;
}

// typo and loose both ask about the same guess, so the last answer is kept.
let last: { candidates: readonly Candidate[]; text: string; overlap: GramOverlap } | null = null;

/** How many trigrams `text` shares with each name of the candidates. */
export function gramOverlap(candidates: readonly Candidate[], text: string): GramOverlap {
  if (last?.candidates === candidates && last.text === text) return last.overlap;
  const { names, postings } = indexOf(candidates);
  const grams = trigrams(text);
  const shared = new Int32Array(names.length);
  const sharedInner = new Int32Array(names.length);
  const touched: number[] = [];
  for (const gram of grams) {
    const inner = isInnerGram(gram);
    for (const position of postings.get(gram) ?? []) {
      if (shared[position] === 0) touched.push(position);
      shared[position]!++;
      if (inner) sharedInner[position]!++;
    }
  }
  const overlap = { names, shared, sharedInner, inputGramCount: grams.size, touched };
  last = { candidates, text, overlap };
  return overlap;
}

/** Positions in gramOverlap's `names` of the names `from` to `to` letters long. */
export function namesOfLength(
  candidates: readonly Candidate[],
  from: number,
  to: number,
): number[] {
  const { byLength } = indexOf(candidates);
  const out: number[] = [];
  for (let length = from; length <= to; length++) out.push(...(byLength.get(length) ?? []));
  return out;
}

/**
 * Fewest trigrams two strings within `edits` edits must share. One edit removes
 * at most 3 trigrams from a string's set, so at most 3 * edits can be lost.
 */
export const minSharedGrams = (gramsA: number, gramsB: number, edits: number): number =>
  Math.max(gramsA, gramsB) - 3 * edits;
