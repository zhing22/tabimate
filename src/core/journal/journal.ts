// The Field Journal: every animal the player has ever found, kept forever.
// Pure: a journal goes in, a new one comes out.
import { ENCOUNTERS } from '@/config/encounters';
import type { AnswerLevel } from '@/config/levels';
import type { AnimalId, DateKey, EncounterResult, RoundResult } from '../types';

export interface JournalEntry {
  readonly animalId: AnimalId;
  /** The puzzle on which it was first found. */
  readonly firstFoundKey: DateKey;
  /** Every find counts, on any day (twice in one run counts twice). */
  readonly timesFound: number;
  /** The rarest level it was ever found at. */
  readonly bestLevel: AnswerLevel;
  /**
   * Won over in a wild encounter (v3 Step 9). An animal only befriended has
   * timesFound 0 and its encounter level (ENCOUNTERS.animalLevel) as bestLevel.
   */
  readonly befriended?: boolean;
}

/** Entries by animal id, so a lookup and a JSON save are both simple. */
export type Journal = Readonly<Record<AnimalId, JournalEntry>>;

/** A finished run, as far as the journal cares. */
export interface JournalRun {
  readonly puzzleDate: DateKey;
  readonly results: readonly RoundResult[];
  readonly encounterResults?: readonly EncounterResult[];
}

export const emptyJournal = (): Journal => ({});

/**
 * Every answer ever found, groups included: "penguin" is a real answer and
 * fills its own cell. The journal total and the journal-N goals count this way;
 * sets (sets.ts) count species only, on purpose (a family name is not a bear).
 */
export const journalSize = (journal: Journal): number => Object.keys(journal).length;

export const isInJournal = (journal: Journal, id: AnimalId): boolean =>
  Object.prototype.hasOwnProperty.call(journal, id);

function found(entry: JournalEntry | undefined, id: AnimalId, key: DateKey, level: AnswerLevel) {
  if (!entry) return { animalId: id, firstFoundKey: key, timesFound: 1, bestLevel: level };
  return {
    ...entry,
    firstFoundKey: key < entry.firstFoundKey ? key : entry.firstFoundKey,
    timesFound: entry.timesFound + 1,
    bestLevel: Math.max(entry.bestLevel, level) as AnswerLevel,
  };
}

/** The wild animals a run won over, in order. */
const befriendedIn = (run: JournalRun): AnimalId[] =>
  (run.encounterResults ?? []).flatMap((r) => (r.correct && r.animalId ? [r.animalId] : []));

function befriend(entry: JournalEntry | undefined, id: AnimalId, key: DateKey): JournalEntry {
  if (entry) return { ...entry, befriended: true };
  const bestLevel = ENCOUNTERS.animalLevel;
  return { animalId: id, firstFoundKey: key, timesFound: 0, bestLevel, befriended: true };
}

/** How many animals have been befriended in encounters. */
export const befriendedCount = (journal: Journal): number =>
  Object.values(journal).filter((e) => e.befriended === true).length;

/**
 * Adds a run's finds and the animals it befriended to the journal. Returns the new journal and the animals
 * it had never had before, in the order the run found them. The caller adds a
 * run once (services/progress.ts does it as the day is first recorded).
 */
export function addRun(
  journal: Journal,
  run: JournalRun,
): { journal: Journal; newlyFound: readonly AnimalId[] } {
  const next: Record<AnimalId, JournalEntry> = { ...journal };
  const newlyFound: AnimalId[] = [];
  for (const { match } of run.results) {
    if (match.level === 0) continue;
    const id = match.animalId;
    if (!isInJournal(next, id)) newlyFound.push(id);
    next[id] = found(next[id], id, run.puzzleDate, match.level);
  }
  for (const id of befriendedIn(run)) {
    if (!isInJournal(next, id)) newlyFound.push(id);
    next[id] = befriend(next[id], id, run.puzzleDate);
  }
  return { journal: next, newlyFound };
}

/**
 * Every animal in `ids` in the journal (the debug panel's "Fill journal"):
 * one not yet found is added as found once on `key`, at level 1; animals
 * already found keep their own record.
 */
export function fillJournal(journal: Journal, ids: Iterable<AnimalId>, key: DateKey): Journal {
  const next: Record<AnimalId, JournalEntry> = { ...journal };
  for (const id of ids) {
    if (!isInJournal(next, id))
      next[id] = { animalId: id, firstFoundKey: key, timesFound: 1, bestLevel: 1 };
  }
  return next;
}
