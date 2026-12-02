// The matcher at the size of a compiled prompt (v3 Step 7): speed, and the
// big-list rules that keep a vague guess from landing on a random answer.
import { describe, expect, it } from 'vitest';
import { MATCHER_CONFIG } from '@/config/game';
import { MATCH_BUDGET } from '@/config/performance';
import type { Animal, AnimalId, Prompt } from '../types';
import { judgeGuess } from '../answering';
import { matchAnswer, tooClose } from './index';
import { looseThreshold } from './loose';
import { ANIMALS } from './testFixtures';

const SYLLABLES = ['ka', 'lo', 'mi', 'ra', 'tu', 'ven', 'shi', 'pa', 'gor', 'el', 'zu', 'qua'];
/** A distinct made-up name for each i (12^4 of them), some with two words. */
const nameOf = (i: number) => {
  const s = [i % 12, Math.floor(i / 12) % 12, Math.floor(i / 144) % 12, Math.floor(i / 1728) % 12];
  const word = s.map((n) => SYLLABLES[n]).join('');
  return i % 3 === 0 ? `${word.slice(0, 4)} ${word.slice(4)}` : word;
};

/** A prompt with `count` made-up animals (each with a two-word alias), plus `extra`. */
function bigPrompt(count: number, extra: readonly Animal[] = []) {
  const base = ANIMALS.get('tiger')!;
  const made = Array.from({ length: count }, (_, i): Animal => {
    const display = nameOf(i);
    return { ...base, id: `a${i}`, display, aliases: [`${display} beast`] };
  });
  const all = [...made, ...extra];
  const animals = new Map<AnimalId, Animal>(all.map((a) => [a.id, a]));
  const prompt: Prompt = {
    id: `big-${count}`,
    text: 'big',
    answers: all.map((a, i) => ({ animalId: a.id, level: ((i % 4) + 1) as 1 | 2 | 3 | 4 })),
  };
  return { animals, prompt };
}

describe('matching at scale', () => {
  it(`takes under ${MATCH_BUDGET.msPerGuess} ms a guess with ${MATCH_BUDGET.candidates} answers`, () => {
    const { animals, prompt } = bigPrompt(MATCH_BUDGET.candidates);
    // Exact names, aliases, typos, fragments and nonsense, so every strategy runs.
    const guesses = Array.from({ length: MATCH_BUDGET.guesses }, (_, i) => {
      const name = nameOf((i * 37) % MATCH_BUDGET.candidates);
      return [name, `${name} beast`, `${name.slice(0, -1)}q`, name.slice(0, 5), `zz${i}yy`][i % 5]!;
    });
    matchAnswer('warm up', prompt, animals); // builds the prompt's index once
    let best = Infinity;
    for (let run = 0; run < 3; run++) {
      const start = performance.now();
      for (const guess of guesses) matchAnswer(guess, prompt, animals);
      best = Math.min(best, (performance.now() - start) / guesses.length);
    }
    const factor = process.env.CI ? MATCH_BUDGET.ciFactor : 1;
    expect(best).toBeLessThan(MATCH_BUDGET.msPerGuess * factor);
  });

  it('raises the bar for loose matches as the list grows', () => {
    const cfg = MATCHER_CONFIG;
    expect(looseThreshold(500, cfg)).toBe(cfg.minSimilarity);
    expect(looseThreshold(10_000, cfg)).toBeCloseTo(cfg.minSimilarity + cfg.looseRisePerTenfold);
    expect(looseThreshold(10_000_000, cfg)).toBe(cfg.looseMaxSimilarity);
  });

  it('wants 4 letters for a partial match on a big list, 3 on a small one', () => {
    const otter = {
      ...ANIMALS.get('tiger')!,
      id: 'otter',
      display: 'Otter',
      aliases: [],
    };
    const small = bigPrompt(10, [otter]);
    const big = bigPrompt(MATCHER_CONFIG.bigListFrom + 10, [otter]);
    expect(matchAnswer('ott', small.prompt, small.animals).animalId).toBe('otter');
    expect(matchAnswer('ott', big.prompt, big.animals).animalId).toBeNull();
    expect(matchAnswer('otte', big.prompt, big.animals).animalId).toBe('otter');
  });

  it('gives no suggestion when two animals are as likely on a big list, but does on a small one', () => {
    const twin = (id: string, display: string) => ({
      ...ANIMALS.get('tiger')!,
      id,
      display,
      aliases: [],
    });
    const pair = [twin('brava', 'Bravax'), twin('bravo', 'Bravox')];
    const guess = 'bravux'; // one letter off both
    const small = bigPrompt(10, pair);
    const big = bigPrompt(MATCHER_CONFIG.bigListFrom + 10, pair);
    expect(matchAnswer(guess, small.prompt, small.animals).animalId).not.toBeNull();
    expect(matchAnswer(guess, big.prompt, big.animals).animalId).toBeNull();
    // A clear winner on the same big list still gets its suggestion.
    expect(matchAnswer('bravax', big.prompt, big.animals).animalId).toBe('brava');
  });

  it('keeps a clear winner by score on a big list, however close a longer name comes', () => {
    const seal = (id: string, display: string) => ({
      ...ANIMALS.get('tiger')!,
      id,
      display,
      aliases: [],
    });
    const seals = [
      seal('southern', 'Southern elephant seal'),
      seal('northern', 'Northern elephant seal'),
    ];
    const guess = 'sothern elephant seal'; // 1 edit from Southern, 2 from Northern
    const small = bigPrompt(10, seals);
    const big = bigPrompt(MATCHER_CONFIG.bigListFrom + 100, seals);
    expect(matchAnswer(guess, small.prompt, small.animals).animalId).toBe('southern');
    expect(matchAnswer(guess, big.prompt, big.animals).animalId).toBe('southern');
  });

  it('keeps a winner a deliberate tie rule chose, even when the runner-up is as likely', () => {
    const found = (reason: 'whole-word' | 'hash') => ({
      candidate: { animalId: 'a', level: 1 as const, group: false, names: [], grams: [] },
      confidence: 0.8,
      tie: { reason, over: 'b' },
      runnerUp: 0.8,
    });
    expect(tooClose(found('whole-word'), MATCHER_CONFIG)).toBe(false);
    expect(tooClose(found('hash'), MATCHER_CONFIG)).toBe(true);
  });
});

describe('scientific names', () => {
  const redPanda: Animal = {
    ...ANIMALS.get('tiger')!,
    id: 'red-panda',
    display: 'Red panda',
    aliases: ['Ailurus fulgens'],
  };
  const { animals, prompt } = bigPrompt(MATCHER_CONFIG.bigListFrom + 10, [redPanda]);

  it("suggest the common name ('ailurus fulgens' -> Red panda), scoring only once confirmed", () => {
    expect(judgeGuess('ailurus fulgens', prompt, animals, MATCHER_CONFIG)).toEqual({
      kind: 'close',
      input: 'ailurus fulgens',
      suggestion: 'Red panda',
    });
    expect(judgeGuess('Red panda', prompt, animals, MATCHER_CONFIG).kind).toBe('exact');
    // A typo in the scientific name is still a suggestion, never a score.
    expect(judgeGuess('ailurus fulgen', prompt, animals, MATCHER_CONFIG)).toMatchObject({
      kind: 'close',
      suggestion: 'Red panda',
    });
  });
});
