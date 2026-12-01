// The day's bonus quiz (Sunday Deep Dive), shared by both puzzle sources: a
// missing file means no quiz (validate-data makes sure upcoming quiz days have one).
import { themeFor } from '@/config/themes';
import type { BonusItem, DateKey } from '@/core/types';
import { MISSING, type JsonLoader } from './jsonLoader';
import { validateBonus } from './validateBonus';

export const bonusFile = (key: DateKey): string => `data/bonus/${key}.json`;

/** The quiz, on a day whose theme has one and a file; else null. */
export async function loadBonus(
  loader: JsonLoader,
  key: DateKey,
): Promise<readonly BonusItem[] | null> {
  if (!themeFor(key)?.bonusQuiz) return null;
  const file = bonusFile(key);
  const json = await loader.load(file);
  return json === MISSING ? null : validateBonus(json, file, key);
}
