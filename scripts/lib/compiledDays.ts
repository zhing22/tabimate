// validate-data's compiled days (v3 Step 6, from V3_FROM): each read with the
// game's own bundle reader (names were checked when compiled; here the shape,
// and the release record, guard them), and which carry their encounters
// (v3 Step 9), so upcoming days without them are named.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { V3_FROM } from '../../src/config/days.ts';
import { dayBundleFile, readDayBundle } from '../../src/data/dayBundle.ts';

export interface CompiledDays {
  readonly problems: string[];
  /** File names in the days folder ("2026-12-03.json"). */
  readonly files: readonly string[];
  /** Dates whose bundle has its encounters. */
  readonly withEncounters: ReadonlySet<string>;
}

const stem = (name: string) => name.replace(/\.json$/, '');

export function checkCompiledDays(dir: string): CompiledDays {
  const files = existsSync(dir) ? readdirSync(dir).filter((name) => name.endsWith('.json')) : [];
  const problems: string[] = [];
  const withEncounters = new Set<string>();
  for (const name of files) {
    const key = stem(name);
    try {
      if (key < V3_FROM)
        throw new Error(`is before V3_FROM (${V3_FROM}); the game plays puzzles/ then`);
      const json: unknown = JSON.parse(readFileSync(`${dir}/${name}`, 'utf8'));
      const day = readDayBundle(json, { file: dayBundleFile(key), key });
      if (day.puzzle.encounters) withEncounters.add(key);
    } catch (error) {
      problems.push(`days/${name}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  return { problems, files, withEncounters };
}

/** Upcoming days (after today: a live day is frozen as it is) whose bundle has no encounters. */
export function encounterProblems(
  days: CompiledDays,
  needed: readonly string[],
  today: string,
): string[] {
  const missing = needed.filter((k) => k > today && k >= V3_FROM && !days.withEncounters.has(k));
  return missing.length > 0
    ? [
        `missing encounters for upcoming days: ${missing.join(', ')} (npm run encounters:draft, review them in /dev/days.html, then compile)`,
      ]
    : [];
}
