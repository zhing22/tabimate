// Which landmark a journey reached (v3 Step 11): the last one whose score the
// base score (the answers' points, before the encounter multiplier) meets.
import { LANDMARKS, type LandmarkDef } from '@/config/landmarks';
import { biomeFor } from './journey';

/** The last landmark passed, or null before the first. */
export function landmarkReached(
  base: number,
  landmarks: readonly LandmarkDef[] = LANDMARKS,
): LandmarkDef | null {
  let reached: LandmarkDef | null = null;
  for (const landmark of landmarks) if (base >= landmark.score) reached = landmark;
  return reached;
}

/** What the results and the share text say was reached: the last landmark, else the biome. */
export const placeReached = (base: number): string =>
  landmarkReached(base)?.name ?? biomeFor(base).name;
