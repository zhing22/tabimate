// Where a landmark shows on screen (v3 Step 11). Pure. A landmark stands at
// the world x its score maps to, on a scenery layer with that layer's
// parallax: placed relative to the focus (the traveller's world x), it lines
// up with the traveller exactly when the journey reaches its score, and drifts
// by its parallax before and after, like the layer it stands on.
import { LAYERS, PROP_BASE_Y } from '@/config/scenery';
import type { LandmarkLayer } from '@/config/landmarks';

/** Screen x of a landmark's left edge (native px, whole pixels). */
export function landmarkScreenX(
  worldX: number,
  width: number,
  layer: LandmarkLayer,
  focusX: number,
  cameraX: number,
): number {
  const parallax = LAYERS[layer].parallax;
  return Math.round(focusX - cameraX + (worldX - focusX) * parallax - width / 2);
}

/** Screen y of its top edge: standing at the bottom of its layer's band (the ground: behind the walk line). */
export function landmarkScreenY(height: number, layer: LandmarkLayer): number {
  if (layer === 'ground') return PROP_BASE_Y - height;
  const band = LAYERS[layer];
  return band.y + band.height - height;
}
