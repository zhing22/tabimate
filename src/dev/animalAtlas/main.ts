// Dev only (dev/animals.html): the Animal atlas, every animal in the database
// with its sprite. The catalogue (npm run art:catalogue) through the dev art
// API; one portrait per look (looks.ts) from the game's own portrait code,
// worker and cache, asked for only by cells in view (portraitQueue.ts); the
// view kept in the URL (filters.ts). Not in the build.
import '@/ui/styles/index.css';
import './atlas.css';
import { ANIMAL_ATLAS } from '@/config/animalAtlas';
import { BIOMES } from '@/config/biomes';
import { watchViewport } from '@/ui/viewport';
import { biomeStages } from '../spriteReview/data';
import type { AtlasAnimal } from './catalogueFormat';
import { mountControls } from './controls';
import { load, saveFlags } from './data';
import { mountDetail } from './detail';
import {
  classCounts,
  filterAnimals,
  gridRows,
  haystackOf,
  readQuery,
  rowOf,
  sortAnimals,
  toCsv,
  writeQuery,
  type AtlasQuery,
  type GridRow,
} from './filters';
import { atlasGrid } from './grid';
import { portraitQueue } from './portraitQueue';

const $ = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!;

async function main() {
  const started = performance.now();
  watchViewport();
  const { animals, art, looks, portraits, tiers, review } = await load();
  const hay = new Map(animals.map((a) => [a.id, haystackOf(a)]));
  const haystack = (a: AtlasAnimal) => hay.get(a.id)!;
  const flagsOf = (id: string) => review[id]?.flags ?? [];
  const byId = new Map(animals.map((a) => [a.id, a]));
  const stages = biomeStages();
  const biomes = BIOMES.map((b) => ({ id: String(b.id), name: b.name }));
  let query = readQuery(new URLSearchParams(location.search));
  let shown: { order: readonly AtlasAnimal[]; rows: readonly GridRow[] } = { order: [], rows: [] };

  const box = $('#grid');
  const grid = atlasGrid(box, {
    looks,
    queue: portraitQueue(portraits, ANIMAL_ATLAS.portraitsInFlight),
    open: (a) => change({ open: a.id }),
  });
  const detail = mountDetail($('#detail'), {
    portraits,
    looks,
    palettes: art.palettes,
    tiers,
    stages,
    biomes,
    review: (id) => review[id] ?? { flags: [] },
    async save(id, flags, note) {
      const { ok, message } = await saveFlags(id, flags, note);
      if (ok) review[id] = { flags, ...(note.trim() ? { note: note.trim() } : {}) };
      return message;
    },
    close: () => change({ open: '' }),
  });
  const archetypes = [...new Set(animals.map((a) => a.archetype))].sort();
  const controls = mountControls($('#bar'), { archetypes, biomes, change, csv });

  let urlTimer: ReturnType<typeof setTimeout> | undefined;
  const saveUrl = () => {
    clearTimeout(urlTimer);
    urlTimer = setTimeout(() => {
      const params = writeQuery(query).toString();
      history.replaceState(null, '', params ? `?${params}` : location.pathname);
    }, ANIMAL_ATLAS.urlDelayMs);
  };
  const columns = () =>
    Math.max(1, Math.floor(box.clientWidth / ANIMAL_ATLAS.cell[query.size]![0]));

  function render() {
    const sorted = sortAnimals(filterAnimals(animals, query, flagsOf, haystack), query.sort);
    shown = gridRows(sorted, columns(), query.group);
    const stage = query.bg === 'cream' ? undefined : stages.get(query.bg as never);
    grid.show({ order: shown.order, rows: shown.rows, scale: query.size, stage });
    grid.jump(rowOf(shown.rows, Math.min(query.at, Math.max(0, shown.order.length - 1))));
    controls.update(
      query,
      classCounts(animals, query, flagsOf, haystack),
      shown.order.length,
      animals.length,
    );
    const open = byId.get(query.open);
    if (open) detail.show(open);
    else detail.hide();
  }

  function change(partial: Partial<AtlasQuery>) {
    const keepsPlace = Object.keys(partial).every((k) => ['size', 'bg', 'open'].includes(k));
    query = { ...query, ...partial, ...(keepsPlace ? {} : { at: 0 }) };
    if (Object.keys(partial).every((k) => k === 'open')) {
      const open = byId.get(query.open);
      if (open) detail.show(open);
      else detail.hide();
    } else render();
    saveUrl();
  }

  function csv() {
    const url = URL.createObjectURL(new Blob([toCsv(shown.order)], { type: 'text/csv' }));
    Object.assign(document.createElement('a'), { href: url, download: 'animal-atlas.csv' }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  let scrollTimer: ReturnType<typeof setTimeout> | undefined;
  box.addEventListener('scroll', () => {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
      const row = shown.rows[grid.firstRow()];
      const next = row?.kind === 'cells' ? row : shown.rows[grid.firstRow() + 1];
      query = { ...query, at: next?.kind === 'cells' ? next.from : 0 };
      saveUrl();
    }, ANIMAL_ATLAS.urlDelayMs);
  });
  let lastColumns = columns();
  new ResizeObserver(() => {
    if (columns() === lastColumns) return;
    lastColumns = columns();
    render();
  }).observe(box);

  render();
  const ready = Math.round(performance.now() - started);
  $('#ready').textContent = `ready in ${ready} ms · ${looks.count} looks`;
  (window as unknown as { atlasReadyMs: number }).atlasReadyMs = ready;
}

void main().catch((error: unknown) => {
  $('#ready').textContent = `Failed: ${error instanceof Error ? error.message : String(error)}`;
});
