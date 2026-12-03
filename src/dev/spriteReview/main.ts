// Dev only (dev/sprites.html, v3 Step 10): the sprite review page. Every sheet
// in the atlases walking at game scale on a biome's ground, with its palette
// drafts (npm run palettes:auto) beside it; filters by tier, name, drafts and
// flagged; Approve / Needs work saved to art/review.json; the style guide in
// a side panel. Drawn by the game's own portrait code, so what passes here is
// what players see. Not in the build.
import '@/ui/styles/index.css';
import { BIOMES, type BiomeId } from '@/config/biomes';
import type { Palette } from '@/config/render';
import type { Animal } from '@/core/types';
import { readAtlasIndex } from '@/data/atlasIndex';
import { createJsonLoader } from '@/data/jsonLoader';
import { ANIMALS_FILE } from '@/data/localPuzzleSource';
import { ATLAS_INDEX_FILE, createAtlasSheets, loadSpriteArt } from '@/data/spriteArtSource';
import { validateAnimals } from '@/data/validate';
import { NO_PORTRAIT_STORE } from '@/scene/sprites/portraitCache';
import { readAtlasSheet } from '@/scene/sprites/sheetImages';
import { createStillPortraits } from '@/scene/sprites/stillPortraits';
import { watchViewport } from '@/ui/viewport';
import { sheetCard, type CardInput } from './card';
import { biomeStages, loadDrafts, loadGuide, loadReviews, type Review } from './data';

/** Palette drafts shown per sheet. */
const DRAFTS_PER_SHEET = 4;
const $ = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!;

async function load() {
  const loader = createJsonLoader({ baseUrl: '/' });
  const [art, index, catalogue, drafts, reviews] = await Promise.all([
    loadSpriteArt(loader),
    loader.load(ATLAS_INDEX_FILE).then((json) => readAtlasIndex(json)),
    loader.load(ANIMALS_FILE).then((json) => validateAnimals(json, ANIMALS_FILE)),
    loadDrafts(),
    loadReviews(),
  ]);
  const samples = new Map<string, Animal>();
  for (const a of catalogue.values())
    if (a.kind === 'species' && art.animals.has(a.id) && !samples.has(a.archetype))
      samples.set(a.archetype, a);
  const palettes = new Map(art.palettes);
  const colours = new Map(art.animals);
  const cards: CardInput[] = [...index.sheets].flatMap(([sheet, entry]) => {
    const sample = samples.get(sheet);
    if (!sample) return [];
    const mine = Object.entries(drafts)
      .filter(([, d]) => d.archetype === sheet)
      .slice(0, DRAFTS_PER_SHEET);
    const draftAnimals = mine.map(([id, d]) => {
      palettes.set(`draft:${id}`, d.palette as unknown as Palette);
      colours.set(`draft:${id}`, { palette: `draft:${id}` });
      return { ...sample, id: `draft:${id}`, display: d.display };
    });
    return [{ sheet, tier: entry.tier, sample, drafts: draftAnimals, review: reviews[sheet] }];
  });
  const atlas = createAtlasSheets(loader);
  const portraits = createStillPortraits({
    animals: new Map(cards.flatMap((c) => [c.sample, ...c.drafts]).map((a) => [a.id, a])),
    loadArt: () => Promise.resolve({ ...art, palettes, animals: colours }),
    loadSheet: async (sheet) => readAtlasSheet(await atlas(sheet)),
    store: NO_PORTRAIT_STORE,
  });
  return { cards, portraits, reviews };
}

function fillSelect(select: HTMLSelectElement, options: readonly [string, string][]) {
  select.replaceChildren(...options.map(([value, label]) => new Option(label, value)));
}

async function main() {
  watchViewport(); // --dpr for whole-device-pixel sprites
  const [{ cards, portraits, reviews }, guide] = await Promise.all([load(), loadGuide()]);
  $('#guide').textContent = guide;
  const stages = biomeStages();
  fillSelect(
    $('#biome'),
    BIOMES.map((b) => [b.id, b.name]),
  );
  const shown = () => {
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
  };
  const draw = () => {
    const view = {
      stage: stages.get($<HTMLSelectElement>('#biome').value as BiomeId)!,
      scale: Number($<HTMLSelectElement>('#scale').value),
      portraits,
    };
    const list = shown();
    const saved = (sheet: string) => (review: Review) => (reviews[sheet] = review);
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
