// The Sunday bonus quiz files of days before encounters (v2 Step 11): kept
// readable for past days (public/data/bonus/{date}.json). They play as
// encounters after the last prompt (data/bonusFile.ts; config/encounters.ts).
import { V3_FROM } from './days';
import { themeFor } from './themes';

export const BONUS = {
  /** True-or-false questions in a quiz file. */
  questions: 3,
  /** An explanation's length limit, in words. */
  explanationWords: 15,
  /** The theme whose days had a quiz (only days before V3_FROM: later ones have encounters). */
  theme: 'deep-dive',
  /** The choices an old quiz question plays with, true first. */
  choices: ['True', 'False'],
} as const;

/** Whether the game reads a quiz file for this day: a Sunday Deep Dive before V3_FROM. */
export const isQuizDay = (key: string): boolean =>
  key < V3_FROM && themeFor(key)?.id === BONUS.theme;
