// Bonus quiz files of older days (public/data/bonus/{date}.json, before
// encounters replaced them in v3 Step 9) for validate-data: every file must
// still read with the game's own validator, since past days play them; a file
// the game would never ask for (not a quiz day before V3_FROM) is flagged.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { isQuizDay } from '../../src/config/bonus.ts';
import { validateBonus } from '../../src/data/validateBonus.ts';

export interface BonusCheck {
  readonly problems: string[];
  readonly warnings: string[];
  /** Each file's JSON by date, for the released-day freeze. */
  readonly files: ReadonlyMap<string, unknown>;
}

export function checkBonusFiles(dir: string): BonusCheck {
  const problems: string[] = [];
  const warnings: string[] = [];
  const files = new Map<string, unknown>();
  const names = existsSync(dir) ? readdirSync(dir).filter((n) => n.endsWith('.json')) : [];
  for (const name of names) {
    const key = name.slice(0, -'.json'.length);
    try {
      const json: unknown = JSON.parse(readFileSync(`${dir}/${name}`, 'utf8'));
      validateBonus(json, `data/bonus/${name}`, key);
      files.set(key, json);
      if (!isQuizDay(key)) {
        warnings.push(`bonus/${name}: ${key} has no bonus quiz, so it is never shown`);
      }
    } catch (error) {
      problems.push(`bonus/${name}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  return { problems, warnings, files };
}
