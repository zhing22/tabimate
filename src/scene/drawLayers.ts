// The parallax layers, back to front: the current biome's at 1 - blend under
// the next one's at blend (the bottom ground layer stays solid, so the ground
// never turns see-through), with whatever stands on the far and mid layers
// (landmarks, then the background animals) drawn right after each.
import type { AmbientLayer } from '@/config/ambient';
import type { BiomeId } from '@/config/biomes';
import { SCENERY_LAYERS } from '@/config/scenery';
import type { BiomeArtSprites } from './biomes/load';
import type { SceneryBackend } from './drawScenery';
import { tile, type Tiling } from './layers';
import type { WorldState } from './strip';

type Layer = BiomeArtSprites['layers'][number];
/** Drawn after a far or mid layer: what stands on it, given where the view is about. */
export type OnLayer = (layer: AmbientLayer, focusX: number, cameraX: number, width: number) => void;

export function createLayerDrawer(
  backend: SceneryBackend,
  art: Readonly<Record<BiomeId, BiomeArtSprites>>,
  onLayer: OnLayer,
) {
  const tiling: Tiling = { firstX: 0, copies: 0 };

  function drawLayer(layer: Layer | undefined, opacity: number, cameraX: number, width: number) {
    if (!layer || opacity <= 0) return;
    const { firstX, copies } = tile(cameraX, layer.parallax, layer.width, width, tiling);
    for (let c = 0; c < copies; c++) {
      backend.image(layer, firstX + c * layer.width, layer.y, opacity);
    }
  }

  return (state: WorldState, cameraX: number, width: number, focusX: number) => {
    const current = art[state.biome].layers;
    const next = state.nextBiome && state.blend > 0 ? art[state.nextBiome].layers : null;
    const last = current.length - 1;
    for (let i = 0; i <= last; i++) {
      drawLayer(current[i], i === last ? 1 : 1 - state.blend, cameraX, width);
      drawLayer(next?.[i], state.blend, cameraX, width);
      const layer = SCENERY_LAYERS[i];
      if (layer && layer !== 'ground') onLayer(layer, focusX, cameraX, width);
    }
  };
}
