// Dev only (dev/sprites.html, v3 Step 10): the sprite review page. Every sheet
// in the atlases walking at game scale on a biome's ground, with its palette
// drafts (npm run palettes:auto) beside it; filters by tier, name, drafts and
// flagged; Approve / Needs work saved to art/review.json; the style guide in
// a side panel. Drawn by the game's own portrait code, so what passes here is
// what players see. Not in the build.
import '@/ui/styles/index.css';
import './review.css';
import { BIOMES, type BiomeId } from '@/config/biomes';
import type { Palette } from '@/config/render';
import type { Animal, AnimalLookup } from '@/core/types';
import { readAtlasIndex, type AtlasIndex } from '@/data/atlasIndex';
import { createJsonLoader } from '@/data/jsonLoader';
import { ANIMALS_FILE } from '@/data/localPuzzleSource';
import {
  ATLAS_INDEX_FILE,
  createAtlasSheets,
  loadSpriteArt,
  type SpriteArt,
} from '@/data/spriteArtSource';
import { validateAnimals } from '@/data/validate';
import { NO_PORTRAIT_STORE } from '@/scene/sprites/portraitCache';
import { readAtlasSheet } from '@/scene/sprites/sheetImages';
import { createStillPortraits } from '@/scene/sprites/stillPortraits';
import { watchViewport } from '@/ui/viewport';
import { sheetCard, type CardInput } from './card';
import { biomeStages, loadDrafts, loadGuide, loadReviews, type Draft, type Review } from './data';

/** Palette drafts shown per sheet. */
const DRAFTS_PER_SHEET = 4;
const $ = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!;

/** One catalogue species per sheet, with colours, to show it in. */
function samplesBySheet(catalogue: AnimalLookup, art: SpriteArt): Map<string, Animal> {
  const samples = new Map<string, Animal>();
  for (const a of catalogue.values())
    if (a.kind === 'species' && art.animals.has(a.id) && !samples.has(a.archetype))
      samples.set(a.archetype, a);
  return samples;
}

/** Each sheet's card, its drafts standing in as animals ("draft:<id>") with their palettes added to `art`. */
function cardsOf(
  index: AtlasIndex,
  samples: ReadonlyMap<string, Animal>,
  drafts: Record<string, Draft>,
  art: { palettes: Map<string, Palette>; animals: Map<string, { palette: string }> },
) {
  return [...index.sheets].flatMap(([sheet, entry]): CardInput[] => {
    const sample = samples.get(sheet);
    if (!sample) return [];
    const mine = Object.entries(drafts)
      .filter(([, d]) => d.archetype === sheet)
      .slice(0, DRAFTS_PER_SHEET);
    const draftAnimals = mine.map(([id, d]) => {
      art.palettes.set(`draft:${id}`, d.palette as unknown as Palette);
      art.animals.set(`draft:${id}`, { palette: `draft:${id}` });
      return { ...sample, id: `draft:${id}`, display: d.display };
    });
    return [{ sheet, tier: entry.tier, sample, drafts: draftAnimals, review: undefined }];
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
  const cards = cardsOf(index, samplesBySheet(catalogue, art), drafts, colours);
  const atlas = createAtlasSheets(loader);
  const portraits = createStillPortraits({
    animals: new Map(cards.flatMap((c) => [c.sample, ...c.drafts]).map((a) => [a.id, a])),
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
      c.sheet.includes(search) &&
      (!draftsOnly || c.drafts.length > 0) &&
      (!flaggedOnly || reviews[c.sheet]?.status === 'needs-work'),
  );
}

async function main() {
  watchViewport(); // --dpr for whole-device-pixel sprites
  const [{ cards, portraits, reviews }, guide] = await Promise.all([load(), loadGuide()]);
  $('#guide').textContent = guide;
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
    $('#status').textContent = `${list.length} of ${cards.length} sheets.`;
  };
  for (const id of ['#tier', '#biome', '#scale', '#drafts-only', '#flagged-only'])
    $(id).addEventListener('change', draw);
  $('#search').addEventListener('input', draw);
  draw();
}

void main().catch((error: unknown) => {
  $('#status').textContent = `Failed: ${String(error)}`;
});
