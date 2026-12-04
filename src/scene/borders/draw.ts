// Draws the border art in view (v3 Step 6; moved out in v3 Step 11): each
// border's ground tile across its segment along the ground layer's rows, and
// its gateway standing at the segment's middle, where the title card shows.
import { BIOME_BORDER, LAYERS, PROP_BASE_Y } from '@/config/scenery';
import type { SceneryBackend } from '../drawScenery';
import { BIOME_STOPS, borderStartX, gatewayX } from '../strip';
import type { BorderSprites } from './load';
import { borderKey, type BorderKey } from './registry';

export function createBorderDrawer(
  backend: Pick<SceneryBackend, 'image'>,
  borders: ReadonlyMap<BorderKey, BorderSprites>,
) {
  return (cameraX: number, width: number) => {
    for (let i = 1; i < BIOME_STOPS.length; i++) {
      const start = borderStartX(BIOME_STOPS[i]!);
      const end = start + BIOME_BORDER;
      if (end < cameraX || start > cameraX + width) continue;
      const border = borders.get(borderKey(BIOME_STOPS[i - 1]!.id, BIOME_STOPS[i]!.id));
      const ground = border?.groundTile;
      for (let x = start; ground && x < end; x += ground.width) {
        if (x + ground.width < cameraX || x > cameraX + width) continue;
        backend.image(ground, x - cameraX, LAYERS.ground.y, 1);
      }
      const gate = border?.gateway;
      if (gate) {
        const x = Math.round(gatewayX(i) - gate.width / 2 - cameraX);
        backend.image(gate, x, PROP_BASE_Y - gate.height, 1);
      }
    }
  };
}
