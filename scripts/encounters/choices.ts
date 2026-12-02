// Helpers the question types share (v3 Step 9): seeded picks and shuffles,
// a choice list with distinct names, and the names a choice may show. Pure.
import type { Animal } from '../../src/core/types.ts';

export const pick = <T>(list: readonly T[], random: () => number): T | undefined =>
  list[Math.floor(random() * list.length)];

/** A seeded shuffle: each item a random key, sorted by it. */
export const shuffle = <T>(list: readonly T[], random: () => number): T[] =>
  list
    .map((item) => ({ item, key: random() }))
    .sort((a, b) => a.key - b.key)
    .map((x) => x.item);

/** `answer` among `others` (ENCOUNTERS.choices in all), shuffled; null if there aren't enough distinct ones. */
export function withChoices(answer: string, others: readonly string[], random: () => number) {
  const seen = new Set([answer.toLowerCase()]);
  const wrong = others.filter((o) => !seen.has(o.toLowerCase()) && seen.add(o.toLowerCase()));
  if (wrong.length < 3) return null;
  const choices = shuffle([answer, ...wrong.slice(0, 3)], random);
  return { choices, answerIndex: choices.indexOf(answer) };
}

/** "a bird", "an insect". */
export const article = (word: string): string =>
  /^[aeiou]/i.test(word) ? `an ${word}` : `a ${word}`;

/** A name a choice can show: plain words, no "(Lepas anatifera)" left in it. */
export const plainName = (animal: Animal) => /^[\p{L} ,.'-]+$/u.test(animal.display);

export const differentFrom = (wild: Animal) => (a: Animal) =>
  plainName(a) && a.id !== wild.id && a.display !== wild.display;
