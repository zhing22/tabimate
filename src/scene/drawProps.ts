// Props of every biome that can be in view, each where its biome owns the
// ground (mixed by each prop's seeded roll inside a border). The prop cache
// and scratch state are made once: a frame allocates nothing of ours.
import type { BiomeId } from '@/config/biomes';
import { PROP_BASE_Y } from '@/config/scenery';
import type { BiomeArtSprites } from './biomes/load';
import type { SceneryBackend } from './drawScenery';
import { createPropCache, segmentsInView, type SegmentRange } from './props';
import { BIOME_STOPS, biomeOfProp, createWorldState, worldStateAt } from './strip';

export function createPropDrawer(
  backend: SceneryBackend,
  art: Readonly<Record<BiomeId, BiomeArtSprites>>,
  seed: string,
  reducedMotion: boolean,
) {
  const propsFor = createPropCache<BiomeId>(seed, (id) => art[id].props);
  const scratch = createWorldState();
  const edge = createWorldState();
  const segments: SegmentRange = { first: 0, last: 0 };

  function drawBiome(i: number, cameraX: number, width: number) {
    const id = BIOME_STOPS[i]!.id;
    const a = art[id];
    segmentsInView(cameraX, width, a.maxPropWidth, segments);
    for (let s = segments.first; s <= segments.last; s++) {
      const list = propsFor(i, id, s);
      for (let n = 0; n < list.length; n++) {
        const p = list[n]!;
        const prop = a.props[p.kind]!;
        const x = p.x - cameraX;
        if (x > width || x + prop.width < 0) continue;
        if (biomeOfProp(p.x, p.roll, reducedMotion, scratch) !== id) continue;
        backend.image(prop, x, PROP_BASE_Y - prop.height, 1);
      }
    }
  }

  return (cameraX: number, width: number) => {
    const first = worldStateAt(cameraX, edge).index;
    const last = Math.min(BIOME_STOPS.length - 1, worldStateAt(cameraX + width, edge).index + 1);
    for (let i = first; i <= last; i++) drawBiome(i, cameraX, width);
  };
}
