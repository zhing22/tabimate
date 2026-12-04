// Background animals' sprites (v3 Step 11): an archetype's sheet from the
// atlases, recoloured in a biome's muted palette and registered once per
// biome and archetype, loaded on first ask. Until it has loaded (or if its
// sheet is missing) the animal simply isn't drawn.
import { TEMPLATE_KEYS } from '@/config/render';
import type { BiomeId } from '@/config/biomes';
import type { KAPLAYCtx } from 'kaplay';
import { recolor } from '../sprites/recolor';
import { registerSheet } from '../sprites/registerSheet';
import { toCanvas, type LoadedSheet } from '../sprites/sheetImages';
import type { FrameTag } from '../sprites/sheet';
import { mutedPalette } from './mutedPalette';

export interface AmbientSprite {
  readonly name: string;
  readonly tags: Readonly<Record<string, FrameTag>>;
}

export function createAmbientSprites(
  k: KAPLAYCtx,
  loadSheet: (archetype: string) => Promise<LoadedSheet>,
) {
  const ready = new Map<string, AmbientSprite | null>();
  const sheets = new Map<string, Promise<LoadedSheet | null>>();
  const sheetOf = (archetype: string) => {
    let sheet = sheets.get(archetype);
    if (!sheet) sheets.set(archetype, (sheet = loadSheet(archetype).catch(() => null)));
    return sheet;
  };
  async function make(key: string, biome: BiomeId, archetype: string) {
    const sheet = await sheetOf(archetype);
    if (!sheet) return;
    const { pixels } = recolor(sheet.pixels, TEMPLATE_KEYS, mutedPalette(biome));
    const name = `ambient/${key}`;
    await registerSheet(k, name, toCanvas(pixels), pixels, sheet.info);
    ready.set(key, { name, tags: sheet.info.tags });
  }
  return {
    /** The sprite for this animal in this biome, or null while it loads (asking starts it). */
    get(biome: BiomeId, archetype: string): AmbientSprite | null {
      const key = `${biome}/${archetype}`;
      if (!ready.has(key)) {
        ready.set(key, null);
        void make(key, biome, archetype).catch(() => undefined);
      }
      return ready.get(key) ?? null;
    },
  };
}
