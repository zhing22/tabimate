// The prompt bank: name rules (letters, length, words).
import { and, entry, name, type BankEntry } from './rules.ts';

const STARTS = [...'abcdefghijklmnoprstwy'];
const CONTAINS = ['z', 'x', 'q', 'j', 'v'];
const FIRST_WORDS = ['red', 'black', 'white', 'great', 'giant', 'common', 'golden', 'little'];
const cap = (s: string) => s[0]!.toUpperCase() + s.slice(1);

export const NAME_BANK: readonly BankEntry[] = [
  ...STARTS.map((l) =>
    entry(
      `starts-with-${l}`,
      `Name an animal whose name starts with ${l.toUpperCase()}`,
      name({ rule: 'startsWith', text: l }),
    ),
  ),
  ...CONTAINS.map((l) =>
    entry(
      `contains-${l}`,
      `Name an animal with ${l === 'x' ? 'an' : 'a'} ${l.toUpperCase()} in its name`,
      name({ rule: 'contains', letter: l }),
    ),
  ),
  ...FIRST_WORDS.map((w) =>
    entry(
      `starts-with-word-${w}`,
      `Name an animal whose name begins with "${cap(w)}"`,
      name({ rule: 'startsWith', text: `${w} ` }),
    ),
  ),
  entry(
    'double-letter',
    'Name an animal with a double letter in its name',
    name({ rule: 'doubleLetter' }),
  ),
  entry(
    'one-long-word',
    'Name an animal with a one-word name over 6 letters',
    and(name({ rule: 'wordCount', count: 1 }), name({ rule: 'lengthMoreThan', length: 6 })),
  ),
  entry(
    'one-word-name',
    'Name an animal with a one-word name',
    name({ rule: 'wordCount', count: 1 }),
  ),
  entry(
    'three-word-name',
    'Name an animal with a three-word name',
    name({ rule: 'wordCount', count: 3 }),
  ),
  entry(
    'short-name',
    'Name an animal whose name has fewer than 5 letters',
    name({ rule: 'lengthLessThan', length: 5 }),
  ),
  entry(
    'long-name',
    'Name an animal whose name has more than 15 letters',
    name({ rule: 'lengthMoreThan', length: 15 }),
  ),
];
