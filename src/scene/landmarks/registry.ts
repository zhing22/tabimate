// Every landmark's look (v3 Step 11): its size and the code-drawn placeholder
// that stands in until public/assets/scenery/landmarks/<art>.png exists (the
// type makes a landmark in config/landmarks.ts without art a compile error).
import type { LandmarkId } from '@/config/landmarks';
import type { Painter } from '../biomes/types';
import { greatOak, hayMeadow, lookoutTower, oldWindmill, rangerHut, townFountain } from './early';
import {
  baseCamp,
  eagleCrag,
  heronBoardwalk,
  hiddenWaterfall,
  stoneArch,
  summitCairn,
  vineTemple,
} from './late';

export interface LandmarkArt {
  readonly width: number;
  readonly height: number;
  readonly source: Painter;
}

export const LANDMARK_ART: Readonly<Record<LandmarkId, LandmarkArt>> = {
  'town-fountain': { width: 20, height: 18, source: townFountain },
  'old-windmill': { width: 28, height: 44, source: oldWindmill },
  'hay-meadow': { width: 26, height: 16, source: hayMeadow },
  'lookout-tower': { width: 14, height: 40, source: lookoutTower },
  'ranger-hut': { width: 24, height: 22, source: rangerHut },
  'great-oak': { width: 30, height: 48, source: greatOak },
  'stone-arch': { width: 26, height: 28, source: stoneArch },
  'eagle-crag': { width: 40, height: 50, source: eagleCrag },
  'hidden-waterfall': { width: 30, height: 46, source: hiddenWaterfall },
  'vine-temple': { width: 30, height: 28, source: vineTemple },
  'heron-boardwalk': { width: 40, height: 12, source: heronBoardwalk },
  'base-camp': { width: 26, height: 18, source: baseCamp },
  'summit-cairn': { width: 18, height: 40, source: summitCairn },
};
