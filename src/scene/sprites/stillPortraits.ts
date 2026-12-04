import { BIOMES } from '@/config/biomes';
import type { CosmeticId } from '@/config/cosmetics';
import type { OutfitId } from '@/config/outfits';
import { TEMPLATE_KEYS } from '@/config/render';
import { representativeFor } from '@/core/hierarchy';
import type { PortraitImage, Portraits } from '@/core/portrait';
import type { Animal, AnimalLookup, Movement } from '@/core/types';
import { spritePalette } from './paletteUtils';
import { travellerStill } from '../traveller/sheet';
import { cachedPortraits, type PortraitStore } from './portraitCache';
import { imageOf, portraitSlot, portraitVersion } from './portraitImage';
import { createPortraitMaker, type MakePortrait } from './portraitMaker';
import { recolor, type Pixels } from './recolor';
import type { SheetInfo } from './sheet';
import type { LoadedSheet, PixelArt } from './sheetImages';

export interface StillPortraitOptions {
  readonly loadArt: () => Promise<PixelArt>;
  readonly loadSheet: (archetype: string) => Promise<LoadedSheet>;
  /** Every animal, so a group finds its representative. */
  readonly animals: AnimalLookup;
  /** The traveller's still in an outfit (traveller/sheet.ts); tests swap it out. */
  readonly player?: (outfit: OutfitId, cosmetics: readonly CosmeticId[]) => PortraitImage | null;
  /** Achievement cosmetics the traveller wears (v3 Step 11). */
  readonly cosmetics?: () => readonly CosmeticId[];
  /**
   * Tests only: makes the UI still and its cycle at once, on the main thread,
   * skipping the maker and the store. Without it, portraits come from
   * `maker` and are kept in `store`.
   */
  readonly toPortrait?: (pixels: Pixels, sheet: SheetInfo, tag: string) => PortraitImage;
  /** Where portraits are made (v3 Step 10): the recolour worker, else the main thread. */
  readonly maker?: MakePortrait;
  /** Where finished portraits are kept between visits (Cache Storage). */
  readonly store?: PortraitStore;
}

/** The cycle a portrait plays: how the animal gets about (the sheet's walk if it lacks it). */
const MOVE_TAG: Readonly<Record<Movement, string>> = { land: 'walk', sky: 'flap', water: 'swim' };

/**
 * Pixel portraits of any animal, for the UI (the Field Journal), without the
 * scene: the scene registers sprites for today's animals only. Each sheet and
 * each portrait is made once, on first ask, off the main thread where it can
 * be, and kept between visits (v3 Step 10); null asks for the traveller
 * (code-drawn, no sheet). Null where there is no sheet or palette, or
 * something failed to load: the UI shows the emoji.
 */
export function createStillPortraits(options: StillPortraitOptions): Portraits {
  let art: Promise<PixelArt> | undefined;
  let maker: MakePortrait | undefined;
  const sheets = new Map<string, Promise<LoadedSheet>>();
  const made = new Map<string, Promise<PortraitImage | null>>();
  let warned = false; // one warning, not one per animal
  // By outfit and what is worn with it: a cosmetic unlocked later shows at once.
  const players = new Map<string, Promise<PortraitImage | null>>();
  const playerStill = options.player ?? travellerStill;
  const sources: Sources = {
    options,
    art: () => (art ??= options.loadArt()),
    sheet: (archetype) =>
      sheets.get(archetype) ?? sheets.set(archetype, options.loadSheet(archetype)).get(archetype)!,
    maker: () => (maker ??= options.maker ?? createPortraitMaker()),
    store: options.store ?? cachedPortraits(globalThis.caches),
  };

  return (animal, shiny, outfit = BIOMES[0].outfit) => {
    if (!animal) {
      const worn = options.cosmetics?.() ?? [];
      const key = `${outfit}|${worn.join(',')}`;
      let still = players.get(key);
      if (!still) players.set(key, (still = Promise.resolve(playerStill(outfit, worn))));
      return still;
    }
    const key = `${animal.id}${shiny ? '/shiny' : ''}`;
    let image = made.get(key);
    if (!image) {
      image = makePortrait(animal, shiny, sources).catch((error: unknown) => {
        if (!warned) console.warn(`Portraits failed (first: ${animal.id}); showing emoji.`, error);
        warned = true;
        return null;
      });
      made.set(key, image);
    }
    return image;
  };
}

/** The art and sheets, each loaded once, and where portraits are made and kept. */
interface Sources {
  readonly options: StillPortraitOptions;
  readonly art: () => Promise<PixelArt>;
  readonly sheet: (archetype: string) => Promise<LoadedSheet>;
  readonly maker: () => MakePortrait;
  readonly store: PortraitStore;
}

/**
 * One portrait: the source animal's sheet in its colours, playing how it
 * moves; from the store when it was made before (then no sheet is loaded).
 */
async function makePortrait(
  animal: Animal,
  shiny: boolean,
  { options, art, sheet, maker, store }: Sources,
): Promise<PortraitImage | null> {
  const { animals, palettes, sheets, sheetVersions } = await art();
  const source = representativeFor(animal, options.animals);
  const colours = animals.get(source.id);
  if (!colours || !sheets.includes(source.archetype)) return null;
  const palette = spritePalette(colours, shiny, palettes, source !== animal);
  if (!palette) return null;
  const tag = MOVE_TAG[animal.movement];
  if (options.toPortrait) {
    // Tests only: made at once on the main thread, never kept.
    const loaded = await sheet(source.archetype);
    const { pixels } = recolor(loaded.pixels, TEMPLATE_KEYS, palette);
    return options.toPortrait(pixels, loaded.info, tag);
  }
  const slot = portraitSlot(animal.id, shiny);
  const version = portraitVersion(
    palette,
    sheetVersions?.get(source.archetype) ?? source.archetype,
    tag,
  );
  const kept = await store.get(slot, version);
  if (kept) return imageOf(kept);
  const loaded = await sheet(source.archetype);
  const blobs = await maker()({ pixels: loaded.pixels, info: loaded.info, palette, tag });
  void store.put(slot, version, blobs);
  return imageOf(blobs);
}
