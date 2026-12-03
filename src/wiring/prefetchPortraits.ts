// After the results show (v3 Step 10): the most recent finds' portraits are
// made in idle time, one at a time, so the Field Journal opens with them
// ready (and kept in Cache Storage for the next visit).
import { PORTRAIT_CACHE } from '@/config/sprites';
import type { Journal } from '@/core/journal/journal';
import type { Portraits } from '@/core/portrait';
import type { AnimalLookup } from '@/core/types';

type Idle = (work: () => void) => void;

/** requestIdleCallback where there is one, else a gap (Safari), so the results stay responsive. */
const whenIdle: Idle = (work) =>
  typeof requestIdleCallback === 'function'
    ? void requestIdleCallback(work)
    : void setTimeout(work, PORTRAIT_CACHE.idleFallbackMs);

/** The journal's most recent finds first (by the day first found), at most `count`. */
export function recentFinds(journal: Journal, count: number): string[] {
  return Object.values(journal)
    .sort(
      (a, b) =>
        b.firstFoundKey.localeCompare(a.firstFoundKey) || a.animalId.localeCompare(b.animalId),
    )
    .slice(0, count)
    .map((e) => e.animalId);
}

export function prefetchRecentFinds(
  portraits: Portraits | undefined,
  animals: AnimalLookup,
  journal: Journal,
  idle: Idle = whenIdle,
): void {
  if (!portraits) return;
  const queue = recentFinds(journal, PORTRAIT_CACHE.prefetch).flatMap((id) => {
    const animal = animals.get(id);
    return animal ? [animal] : [];
  });
  const step = () => {
    const animal = queue.shift();
    if (!animal) return;
    void portraits(animal, false).finally(() => idle(step));
  };
  idle(step);
}
