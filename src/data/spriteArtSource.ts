import type { HexColour } from '@/config/colour';
import type { AnimalArt } from '@/config/render';
import type { AnimalId } from '@/core/types';
import { ATLAS } from '@/config/data';
import { readAtlasIndex, type AtlasIndex, type AtlasSheet } from './atlasIndex';
import { DataError } from './dataError';
import { loadRequired, type JsonLoader } from './jsonLoader';
import { ANIMALS_FILE } from './localPuzzleSource';
import {
  validateAnimalArt,
  validateMasterPalette,
  validatePalettes,
  type PaletteRegistry,
} from './validateArt';

export const PALETTES_FILE = 'data/palettes.json';
export const MASTER_PALETTE_FILE = 'data/master-palette.json';
/** The sprite atlas index (v3 Step 10): every sheet's place in a few atlas images. */
export const ATLAS_INDEX_FILE = ATLAS.index;

/** The sheet names and versions an index gives. */
function sheetList({ atlases, sheets }: AtlasIndex) {
  const versionOf = (s: AtlasSheet) => `${atlases[s.atlas]!.file}@${s.x},${s.y},${s.frames}`;
  return {
    sheets: [...sheets.keys()],
    sheetVersions: new Map([...sheets].map(([name, s]) => [name, versionOf(s)])),
  };
}

/** Everything the pixel sprites need besides the sheets themselves. */
export interface SpriteArt {
  readonly palettes: PaletteRegistry;
  readonly master: readonly HexColour[];
  readonly animals: ReadonlyMap<AnimalId, AnimalArt>;
  /** Archetypes with a sheet in the atlases; the rest are drawn as emoji. */
  readonly sheets: readonly string[];
  /**
   * Each sheet's version: its atlas file (content-hashed in a build) and place,
   * so a cached portrait is made again when its sheet changes (v3 Step 10).
   */
  readonly sheetVersions: ReadonlyMap<string, string>;
}

/**
 * Loads and validates palettes, the master palette, animal colours and the
 * sheet list. animals.json comes through the shared loader, so the puzzle
 * source and this read one fetch.
 */
export async function loadSpriteArt(loader: JsonLoader): Promise<SpriteArt> {
  const [palettesJson, masterJson, animalsJson, manifestJson] = await Promise.all(
    [PALETTES_FILE, MASTER_PALETTE_FILE, ANIMALS_FILE, ATLAS_INDEX_FILE].map((file) =>
      loadRequired(loader, file),
    ),
  );
  const palettes = validatePalettes(palettesJson, PALETTES_FILE);
  return {
    palettes,
    master: validateMasterPalette(masterJson, MASTER_PALETTE_FILE),
    animals: validateAnimalArt(animalsJson, ANIMALS_FILE, palettes),
    ...sheetList(readAtlasIndex(manifestJson)),
  };
}

/**
 * Sprite art for animals whose colours come from elsewhere (a compiled day,
 * v3 Step 6, or the animal directory): the shared master palette and sheet
 * list with them, but not animals.json. The maps may keep growing.
 */
export async function loadArtWith(
  loader: JsonLoader,
  own: Pick<SpriteArt, 'animals' | 'palettes'>,
): Promise<SpriteArt> {
  const [masterJson, manifestJson] = await Promise.all(
    [MASTER_PALETTE_FILE, ATLAS_INDEX_FILE].map((file) => loadRequired(loader, file)),
  );
  return {
    ...own,
    master: validateMasterPalette(masterJson, MASTER_PALETTE_FILE),
    ...sheetList(readAtlasIndex(manifestJson)),
  };
}

/** An archetype's sheet as downloaded: its atlas image and where in it the sheet lies. */
export interface AtlasSheetFiles {
  readonly image: HTMLImageElement;
  readonly sheet: AtlasSheet;
}

export function loadImage(url: string, file: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new DataError(file, null, 'could not be loaded'));
    image.src = url;
  });
}

/**
 * The atlases for one loader: the index read once, each atlas image
 * downloaded once however many sheets come from it (a few requests for all
 * the art), and a sheet that isn't in the index named.
 */
export function createAtlasSheets(loader: JsonLoader) {
  let index: Promise<AtlasIndex> | undefined;
  const images = new Map<number, Promise<HTMLImageElement>>();
  const indexOnce = () =>
    (index ??= loadRequired(loader, ATLAS_INDEX_FILE).then((json) => readAtlasIndex(json)));
  return async (archetype: string): Promise<AtlasSheetFiles> => {
    const { atlases, sheets } = await indexOnce();
    const sheet = sheets.get(archetype);
    if (!sheet) throw new DataError(ATLAS_INDEX_FILE, archetype, 'is not in the sprite atlases');
    const { file } = atlases[sheet.atlas]!;
    let image = images.get(sheet.atlas);
    if (!image) images.set(sheet.atlas, (image = loadImage(loader.url(file), file)));
    return { image: await image, sheet };
  };
}
