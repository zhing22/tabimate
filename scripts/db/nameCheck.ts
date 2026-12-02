// Catches bad Wikidata labels before they become answers ("Don Hugo" for the
// silk moth, "Caveman" for Homo erectus): a display that is neither one of
// the taxon's listed English common names (P1843) nor close to its English
// Wikipedia title, or that looks like a person's name or a nickname. Listed in
// db/report.md for a person (curated.json fixes them). Pure.
import { NICKNAME_WORDS, PERSON_NAMES, TITLE_SIMILARITY } from '../../src/config/dbNames.ts';
import { nameKey } from './names.ts';
import type { TaxonRow } from './queries.ts';

/** Strongest first: the order the report lists them in. */
export const NAME_FLAG_REASONS = [
  'looks like a person or nickname',
  'differs from the article title',
  'nothing confirms it',
] as const;
export type NameFlagReason = (typeof NAME_FLAG_REASONS)[number];

export interface NameFlag {
  readonly id: string;
  readonly display: string;
  readonly reason: NameFlagReason;
  /** What it could be called instead: its Wikipedia title, else its scientific name. */
  readonly hint: string | null;
}

const stripQualifier = (title: string) => title.replace(/\s*\([^)]*\)\s*$/, '');
const letters = (s: string) => nameKey(s).replace(/[^a-z]/g, '');

/** Edit distance between two strings (Levenshtein). */
function distance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(
        row[j]! + 1,
        next[j - 1]! + 1,
        row[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
    row = next;
  }
  return row[b.length]!;
}

/** Whether two names are the same or nearly ("Grey wolf" and "Gray wolf"; one inside the other). */
export function closeNames(a: string, b: string): boolean {
  const x = letters(a);
  const y = letters(b);
  if (x === '' || y === '') return false;
  if (x.includes(y) || y.includes(x)) return true;
  return 1 - distance(x, y) / Math.max(x.length, y.length) >= TITLE_SIMILARITY;
}

/** "Don Hugo", "Mr Whiskers", "Caveman"; never a possessive ("Steller's sea eagle", "Peters' frog"). */
export function looksLikePerson(display: string): boolean {
  // Raw words, not nameKey(): its plural folding would make "Boie's" into "boy".
  const words = display
    .normalize('NFD')
    .toLowerCase()
    .split(/[^a-z]+/)
    .filter((w) => w !== '');
  const first = words[0] ?? '';
  const possessive = /['’]/.test(display.split(' ')[0] ?? '');
  return (
    (!possessive && (PERSON_NAMES as readonly string[]).includes(first)) ||
    words.some((w) => (NICKNAME_WORDS as readonly string[]).includes(w))
  );
}

/** The flag for one record's display, or null when it looks fine. */
export function checkName(
  id: string,
  display: string,
  row: Pick<TaxonRow, 'commonNames' | 'enwiki' | 'scientific'>,
): NameFlag | null {
  const title = row.enwiki === null ? null : stripQualifier(row.enwiki);
  const flag = (reason: NameFlagReason): NameFlag => ({
    id,
    display,
    reason,
    hint: title ?? row.scientific,
  });
  // Wikipedia agreeing settles it ("Juan Fernández fur seal" is a place, not a person).
  if (title !== null && closeNames(display, title)) return null;
  if (looksLikePerson(display)) return flag('looks like a person or nickname');
  if (row.commonNames.some((n) => nameKey(n) === nameKey(display)) || title === null) return null;
  // An article under a common name that isn't this display is a strong sign; one
  // under the scientific name leaves nothing to compare the display with.
  const titleIsCommon = row.scientific === null || nameKey(title) !== nameKey(row.scientific);
  return flag(titleIsCommon ? 'differs from the article title' : 'nothing confirms it');
}
