// The Animal atlas's data (dev/animals.html): the catalogue and flags through
// the dev art API, the game's sprite art, and portraits: one per look
// (looks.ts), made by the game's own portrait code, worker and cache.
import type { AnimalFlag } from '@/config/animalAtlas';
import { readAtlasIndex } from '@/data/atlasIndex';
import { createJsonLoader } from '@/data/jsonLoader';
import { ATLAS_INDEX_FILE, createAtlasSheets, loadSpriteArt } from '@/data/spriteArtSource';
import { readAtlasSheet } from '@/scene/sprites/sheetImages';
import { createStillPortraits } from '@/scene/sprites/stillPortraits';
import { unpackCatalogue, type CatalogueFile } from './catalogueFormat';
import { buildLooks } from './looks';

export const API = '/__dev/art';
export type Review = Record<string, { flags: AnimalFlag[]; note?: string }>;

export async function load() {
  const loader = createJsonLoader({ baseUrl: '/' });
  const [catalogue, art, index, review] = await Promise.all([
    fetch(`${API}/catalogue`).then(async (r) => {
      if (!r.ok)
        throw new Error(((await r.json()) as { message?: string }).message ?? String(r.status));
      return (await r.json()) as CatalogueFile;
    }),
    loadSpriteArt(loader),
    loader.load(ATLAS_INDEX_FILE).then((json) => readAtlasIndex(json)),
    fetch(`${API}/animal-review`).then((r): Promise<Review> =>
      r.ok ? (r.json() as Promise<Review>) : Promise.resolve({}),
    ),
  ]);
  const animals = unpackCatalogue(catalogue);
  const looks = buildLooks(animals, art.palettes);
  const atlas = createAtlasSheets(loader);
  const portraits = createStillPortraits({
    animals: looks.animals,
    loadArt: () => Promise.resolve({ ...art, animals: looks.art }),
    loadSheet: async (sheet) => readAtlasSheet(await atlas(sheet)),
  });
  const tiers = new Map([...index.sheets].map(([sheet, entry]) => [sheet, entry.tier]));
  return { animals, art, looks, portraits, tiers, review };
}

/** Saves an animal's flags and note; ok, and the server's message. */
export async function saveFlags(id: string, flags: AnimalFlag[], note: string) {
  const response = await fetch(`${API}/animal-review/${id}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ flags, note }),
  });
  const message =
    ((await response.json()) as { message?: string }).message ?? String(response.status);
  return { ok: response.ok, message };
}
