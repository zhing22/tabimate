// Draws the landmarks on one scenery layer (v3 Step 11), each where
// place.ts puts it for this focus and camera; those off screen are skipped.
import type { LandmarkLayer } from '@/config/landmarks';
import type { SceneryBackend } from '../drawScenery';
import type { LandmarkSprite } from './load';
import { landmarkScreenX, landmarkScreenY } from './place';

export function createLandmarkDrawer(
  backend: Pick<SceneryBackend, 'image'>,
  landmarks: readonly LandmarkSprite[],
) {
  return (layer: LandmarkLayer, focusX: number, cameraX: number, width: number) => {
    for (let i = 0; i < landmarks.length; i++) {
      const l = landmarks[i]!;
      if (l.def.layer !== layer) continue;
      const x = landmarkScreenX(l.worldX, l.width, layer, focusX, cameraX);
      if (x > width || x + l.width < 0) continue;
      backend.image(l, x, landmarkScreenY(l.height, layer), 1);
    }
  };
}
