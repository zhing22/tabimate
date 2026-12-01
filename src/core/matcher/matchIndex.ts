// A prompt's candidates indexed for matching (v3 Step 7): built once per
// candidate list (buildCandidates caches the list per prompt), so a guess
// against thousands of answers looks names up instead of scanning them all.
// The trigram index for typo and loose is gramIndex.ts.
import type { Candidate } from './types';

/** One name of one candidate: n is its position in candidate.names (0 = display). */
export interface NameRef {
  readonly candidate: Candidate;
  readonly n: number;
}

export interface MatchIndex {
  /** Every normalized name -> the candidates that have it. */
  readonly byName: ReadonlyMap<string, readonly NameRef[]>;
  /** The first WORD_KEY letters from each word start of each name -> those names. */
  readonly byWordStart: ReadonlyMap<string, readonly NameRef[]>;
}

/** Letters a word-start key holds: 'partial' never takes a shorter guess. */
export const WORD_KEY = 3;

const push = <K, V>(map: Map<K, V[]>, key: K, value: V) => {
  const list = map.get(key);
  if (list) list.push(value);
  else map.set(key, [value]);
};

const indexes = new WeakMap<readonly Candidate[], MatchIndex>();

export function buildIndex(candidates: readonly Candidate[]): MatchIndex {
  const cached = indexes.get(candidates);
  if (cached) return cached;
  const byName = new Map<string, NameRef[]>();
  const byWordStart = new Map<string, NameRef[]>();
  for (const candidate of candidates) {
    candidate.names.forEach((name, n) => {
      const ref = { candidate, n };
      push(byName, name, ref);
      const keys = new Set<string>();
      for (let i = 0; i < name.length; i++) {
        if (i === 0 || name[i - 1] === ' ') keys.add(name.slice(i, i + WORD_KEY));
      }
      for (const key of keys) push(byWordStart, key, ref);
    });
  }
  const index = { byName, byWordStart };
  indexes.set(candidates, index);
  return index;
}

const unique = (refs: readonly NameRef[]): Candidate[] => [
  ...new Set(refs.map((r) => r.candidate)),
];

/** Candidates whose display name (or, with `alias`, an alias) is exactly `text`. */
export function named(candidates: readonly Candidate[], text: string, alias = false): Candidate[] {
  const refs = buildIndex(candidates).byName.get(text) ?? [];
  return unique(refs.filter((r) => (alias ? r.n > 0 : r.n === 0)));
}

/** Candidates with a name some word of which starts with the first letters of `text`. */
export const startingWith = (candidates: readonly Candidate[], text: string): Candidate[] =>
  unique(buildIndex(candidates).byWordStart.get(text.slice(0, WORD_KEY)) ?? []);

/** Candidates with a name that is a run of whole words of `text` ("a red fox" -> red fox). */
export function namedWithin(candidates: readonly Candidate[], text: string): Candidate[] {
  const { byName } = buildIndex(candidates);
  const words = text.split(' ');
  const refs: NameRef[] = [];
  for (let from = 0; from < words.length; from++) {
    for (let to = from + 1; to <= words.length; to++) {
      refs.push(...(byName.get(words.slice(from, to).join(' ')) ?? []));
    }
  }
  return unique(refs);
}
