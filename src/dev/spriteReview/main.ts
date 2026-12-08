// Dev only (dev/sprites.html, v3 Step 10): the sprite review page. Every sheet
// in the atlases, each with every catalogue animal it draws walking at game
// scale on a biome's ground (a sheet only the database uses in its default
// palette), and its palette drafts (npm run palettes:auto) beside them;
// filters by tier, sheet or animal name, drafts and flagged; Approve / Needs
// work saved to art/review.json. Drawn by the game's own portrait code, so
// what passes here is what players see. Not in the build.
import '@/ui/styles/index.css';
import './review.css';
import { BIOMES, type BiomeId } from '@/config/biomes';
import type { Palette } from '@/config/render';
import type { Animal, AnimalLookup } from '@/core/types';
import { readAtlasIndex, type AtlasIndex } from '@/data/atlasIndex';
import { createJsonLoader } from '@/data/jsonLoader';
import { ANIMALS_FILE } from '@/data/localPuzzleSource';
import { ATLAS_INDEX_FILE, createAtlasSheets, loadSpriteArt } from '@/data/spriteArtSource';
import { validateAnimals } from '@/data/validate';
import { NO_PORTRAIT_STORE } from '@/scene/sprites/portraitCache';
import { readAtlasSheet } from '@/scene/sprites/sheetImages';
import { createStillPortraits } from '@/scene/sprites/stillPortraits';
import { watchViewport } from '@/ui/viewport';
import { sheetCard, type CardInput } from './card';
import { biomeStages, loadDrafts, loadReviews, type Draft, type Review } from './data';

/** Palette drafts shown per sheet. */
const DRAFTS_PER_SHEET = 4;
const $ = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!;

/** Palettes and which palette each animal (or stand-in) wears, added to as the page builds. */
type Colours = { palettes: Map<string, Palette>; animals: Map<string, { palette: string }> };

/**
 * Every catalogue species each sheet draws, A to Z; a sheet only the
 * database uses gets a stand-in in its default palette (the palette named
 * after the sheet), when there is one.
 */
function animalsBySheet(
  catalogue: AnimalLookup,
  art: Colours,
  index: AtlasIndex,
): Map<string, Animal[]> {
  const bySheet = new Map<string, Animal[]>();
  const species = [...catalogue.values()]
    .filter((a) => a.kind === 'species' && art.animals.has(a.id))
    .sort((a, b) => a.display.localeCompare(b.display));
  for (const a of species) bySheet.set(a.archetype, [...(bySheet.get(a.archetype) ?? []), a]);
  const template = species[0];
  for (const sheet of index.sheets.keys())
    if (!bySheet.has(sheet) && template && art.palettes.has(sheet)) {
      art.animals.set(`sheet:${sheet}`, { palette: sheet });
      bySheet.set(sheet, [
        { ...template, id: `sheet:${sheet}`, display: `${sheet} (database)`, archetype: sheet },
      ]);
    }
  return bySheet;
}

/** Each sheet's card, its drafts standing in as animals ("draft:<id>") with their palettes added to `art`. */
function cardsOf(
  index: AtlasIndex,
  bySheet: ReadonlyMap<string, readonly Animal[]>,
  drafts: Record<string, Draft>,
  art: Colours,
) {
  return [...index.sheets].flatMap(([sheet, entry]): CardInput[] => {
    const animals = bySheet.get(sheet);
    const sample = animals?.[0];
    if (!animals || !sample) return [];
    const mine = Object.entries(drafts)
      .filter(([, d]) => d.archetype === sheet)
      .slice(0, DRAFTS_PER_SHEET);
    const draftAnimals = mine.map(([id, d]) => {
      art.palettes.set(`draft:${id}`, d.palette as unknown as Palette);
      art.animals.set(`draft:${id}`, { palette: `draft:${id}` });
      return { ...sample, id: `draft:${id}`, display: d.display };
    });
    return [{ sheet, tier: entry.tier, animals, drafts: draftAnimals, review: undefined }];
  });
}

async function load() {
  const loader = createJsonLoader({ baseUrl: '/' });
  const [art, index, catalogue, drafts, reviews] = await Promise.all([
    loadSpriteArt(loader),
    loader.load(ATLAS_INDEX_FILE).then((json) => readAtlasIndex(json)),
    loader.load(ANIMALS_FILE).then((json) => validateAnimals(json, ANIMALS_FILE)),
    loadDrafts(),
    loadReviews(),
  ]);
  const colours = { palettes: new Map(art.palettes), animals: new Map(art.animals) };
  const bySheet = animalsBySheet(catalogue, colours, index);
  const cards = cardsOf(index, bySheet, drafts, colours);
  const atlas = createAtlasSheets(loader);
  const portraits = createStillPortraits({
    animals: new Map(cards.flatMap((c) => [...c.animals, ...c.drafts]).map((a) => [a.id, a])),
    loadArt: () => Promise.resolve({ ...art, ...colours }),
    loadSheet: async (sheet) => readAtlasSheet(await atlas(sheet)),
    store: NO_PORTRAIT_STORE,
  });
  return { cards, portraits, reviews };
}

/** The cards the filters let through. */
function filtered(cards: readonly CardInput[], reviews: Record<string, Review>): CardInput[] {
  const tier = $<HTMLSelectElement>('#tier').value;
  const search = $<HTMLInputElement>('#search').value.trim().toLowerCase();
  const draftsOnly = $<HTMLInputElement>('#drafts-only').checked;
  const flaggedOnly = $<HTMLInputElement>('#flagged-only').checked;
  return cards.filter(
    (c) =>
      (!tier || c.tier === tier) &&
      (c.sheet.includes(search) ||
        c.animals.some((a) => a.display.toLowerCase().includes(search))) &&
      (!draftsOnly || c.drafts.length > 0) &&
      (!flaggedOnly || reviews[c.sheet]?.status === 'needs-work'),
  );
}

async function main() {
  watchViewport(); // --dpr for whole-device-pixel sprites
  const { cards, portraits, reviews } = await load();
  const stages = biomeStages();
  $<HTMLSelectElement>('#biome').replaceChildren(...BIOMES.map((b) => new Option(b.name, b.id)));
  const saved = (sheet: string) => (review: Review) => (reviews[sheet] = review);
  const draw = () => {
    const stage = stages.get($<HTMLSelectElement>('#biome').value as BiomeId)!;
    const view = { stage, scale: Number($<HTMLSelectElement>('#scale').value), portraits };
    const list = filtered(cards, reviews);
    $('#grid').replaceChildren(
      ...list.map((c) => sheetCard({ ...c, review: reviews[c.sheet] }, view, saved(c.sheet))),
    );
    const shown = list.reduce((n, c) => n + c.animals.length, 0);
    $('#status').textContent = `${shown} animals on ${list.length} of ${cards.length} sheets.`;
  };
  for (const id of ['#tier', '#biome', '#scale', '#drafts-only', '#flagged-only'])
    $(id).addEventListener('change', draw);
  $('#search').addEventListener('input', draw);
  // ?search= opens on one sheet (the Animal atlas links here).
  $<HTMLInputElement>('#search').value = new URLSearchParams(location.search).get('search') ?? '';
  draw();
}

void main().catch((error: unknown) => {
  $('#status').textContent = `Failed: ${String(error)}`;
});
