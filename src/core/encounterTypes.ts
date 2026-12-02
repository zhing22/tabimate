// Wild encounters' data and answers (v3 Step 9; see core/encounter.ts).
import type { AnimalId } from './types';

/** One encounter: a wild animal and its 4-choice question. */
export interface EncounterItem {
  /** The prompt (1-based) it follows. */
  readonly afterPrompt: number;
  /**
   * The wild animal: an EN answer of that prompt, never its CR. Null for an
   * older day's bonus quiz question, which has no animal.
   */
  readonly animalId: AnimalId | null;
  readonly question: string;
  /** ENCOUNTERS.choices of them (an older day's quiz: "True", "False"). */
  readonly choices: readonly string[];
  readonly answerIndex: number;
  /** Shown after the player answers: 15 words or fewer. */
  readonly explanation: string;
}

/** How the player answered one encounter. */
export interface EncounterResult {
  /** The choice picked, by index; null when time ran out (counts as wrong). */
  readonly choice: number | null;
  /** Decided when answered, so the saved run never needs the day's data to score. */
  readonly correct: boolean;
  readonly timeMs: number;
  /** The wild animal (null for an older day's quiz question): befriended when right. */
  readonly animalId: AnimalId | null;
}
