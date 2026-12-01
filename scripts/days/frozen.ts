// A released day is never compiled again (v3 Step 6): players' saved runs hold
// its levels and answer ids. Released means live (on or before today in SGT)
// or recorded in scripts/released-puzzles.json with its bundle's fingerprint.
import type { ReleasedRecord } from '../lib/released.ts';

/** Why this day can't be (re)compiled, or null when it can. */
export function frozenReason(date: string, today: string, record: ReleasedRecord): string | null {
  if (record[`${date}/day`] !== undefined || record[date] !== undefined) {
    return `${date} is recorded as released in scripts/released-puzzles.json`;
  }
  if (date <= today) return `${date} has gone live (today is ${today} in SGT)`;
  return null;
}
