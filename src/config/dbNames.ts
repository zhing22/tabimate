// The display-name check's settings (scripts/db/nameCheck.ts, db/report.md).
// Build-time only, like config/db.ts.

/**
 * The display-name check (scripts/db/nameCheck.ts, db/report.md): first words
 * that make a display look like a person's name or nickname ("Don Hugo").
 * Possessives ("Steller's sea eagle") never count.
 */
export const PERSON_NAMES = [
  'bob',
  'bill',
  'charlie',
  'david',
  'don',
  'george',
  'hugo',
  'james',
  'jane',
  'jenny',
  'john',
  'jose',
  'juan',
  'maria',
  'mary',
  'michael',
  'mr',
  'mrs',
  'miss',
  'paul',
  'peter',
  'sir',
  'uncle',
  'aunt',
] as const;
/** Words that make a display a nickname rather than an animal's name. */
export const NICKNAME_WORDS = [
  'man',
  'woman',
  'men',
  'guy',
  'boy',
  'girl',
  'caveman',
  'mister',
] as const;
/** A display at least this similar to the Wikipedia title (0..1, by letters) counts as close. */
export const TITLE_SIMILARITY = 0.75;
