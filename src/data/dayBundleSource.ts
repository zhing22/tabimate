// Puzzles from compiled day bundles (v3 Step 6): days from V3_FROM play from
// public/data/days/{date}.json, which carries the day's prompts, answers,
// animals and art, so nothing else is needed to play (not animals.json).
import { isDateKey } from '@/core/date';
import type { PuzzleSource } from '@/core/puzzleSource';
import type { DateKey } from '@/core/types';
import { loadBonus } from './bonusFile';
import { dayBundleFile, readDayBundle, type DayBundle } from './dayBundle';
import { MISSING, type JsonLoader } from './jsonLoader';

export function createDayBundleSource(loader: JsonLoader): PuzzleSource {
  const days = new Map<DateKey, Promise<DayBundle | null>>();

  /** The day's bundle, read once; null when there is none. A failure is retried next time. */
  function bundle(key: DateKey): Promise<DayBundle | null> {
    if (!isDateKey(key)) return Promise.reject(new RangeError(`Invalid puzzle key "${key}"`));
    let day = days.get(key);
    if (!day) {
      const file = dayBundleFile(key);
      day = loader
        .load(file)
        .then((json) => (json === MISSING ? null : readDayBundle(json, { file, key })));
      day.catch(() => days.delete(key));
      days.set(key, day);
    }
    return day;
  }

  async function required(key: DateKey): Promise<DayBundle> {
    const day = await bundle(key);
    if (!day) throw new Error(`There is no compiled day for ${key}`);
    return day;
  }

  return {
    async getPuzzle(key) {
      const [day, bonus] = await Promise.all([bundle(key), loadBonus(loader, key)]);
      if (!day) return null;
      return bonus ? { ...day.puzzle, bonus } : day.puzzle;
    },
    getAnimals: async (key) => (await required(key)).animals,
    getDayArt: async (key) => {
      const { art, palettes } = await required(key);
      return { art, palettes };
    },
  };
}
