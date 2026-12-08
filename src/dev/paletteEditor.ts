// Dev only: tune sprite palettes by eye (dev/palettes.html). Not in the build.
// Reuses the game's recolor and palette helpers, so what you see is what ships.
// One editor state; the steps (render, set a colour, load a palette or a
// sheet) are functions over it; its pieces are in paletteParts.ts.
import type { HexColour } from '@/config/colour';
import type { Palette } from '@/config/render';
import { createJsonLoader } from '@/data/jsonLoader';
import { createAtlasSheets, loadSpriteArt, type SpriteArt } from '@/data/spriteArtSource';
import { deriveShades, snapToPalette } from '@/scene/sprites/paletteUtils';
import { readAtlasSheet } from '@/scene/sprites/pixelSpriteProvider';
import { mountPaletteDrafts } from './paletteDrafts';
import {
  copyText,
  fillSelect,
  outlineWarnings,
  readDrafts,
  slotRows,
  writeDrafts,
  type SlotRow,
} from './paletteParts';
import { createPreview, type Preview } from './palettePreview';

const loader = createJsonLoader({ baseUrl: '/' });
const atlas = createAtlasSheets(loader);
const $ = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!;

interface Editor {
  readonly art: SpriteArt;
  readonly sheet: HTMLSelectElement;
  readonly palette: HTMLSelectElement;
  readonly derive: HTMLInputElement;
  readonly snap: HTMLInputElement;
  rows: readonly SlotRow[];
  colours: HexColour[];
  preview: Preview | null;
  /** The auto palette draft being tuned, if any (paletteDrafts.ts): not a palettes.json edit. */
  draftId: string | null;
}

function render(ed: Editor) {
  ed.rows.forEach(({ picker, text }, slot) => {
    picker.value = text.value = ed.colours[slot]!;
    picker.disabled = text.disabled = ed.derive.checked && (slot === 2 || slot === 3);
  });
  const stray = ed.preview?.setPalette(ed.colours as unknown as Palette) ?? [];
  const warnings = outlineWarnings(ed.colours[0]!);
  if (stray.length) warnings.push(`Sheet has non-template colours: ${stray.join(' ')}`);
  $('#warnings').replaceChildren(
    ...warnings.map((w) => Object.assign(document.createElement('li'), { textContent: w })),
  );
  $('#json').textContent = `"${ed.draftId ?? ed.palette.value}": ${JSON.stringify(ed.colours)}`;
}

/** Keeps an edit as a draft in this browser; one that matches palettes.json again is dropped. */
function saveDraft(ed: Editor) {
  if (ed.draftId) return; // an auto draft is approved through its own list
  const drafts = readDrafts();
  const file = ed.art.palettes.get(ed.palette.value) ?? [];
  const same = ed.colours.length === file.length && ed.colours.every((hex, i) => hex === file[i]);
  if (same) delete drafts[ed.palette.value];
  else drafts[ed.palette.value] = ed.colours;
  writeDrafts(drafts);
  $('#draft-note').hidden = same;
}

function setColour(ed: Editor, slot: number, hex: HexColour) {
  const fit = (h: HexColour) => (ed.snap.checked ? snapToPalette(h, ed.art.master) : h);
  ed.colours[slot] = fit(hex);
  if (ed.derive.checked && slot === 1) {
    const { shadow, highlight } = deriveShades(ed.colours[1]!);
    ed.colours[2] = fit(shadow);
    ed.colours[3] = fit(highlight);
  }
  render(ed);
  saveDraft(ed); // only a real edit makes a draft, never just opening a palette
}

function loadPalette(ed: Editor, fromFile = false) {
  ed.draftId = null;
  const saved = fromFile ? undefined : readDrafts()[ed.palette.value];
  ed.colours = [...(saved ?? ed.art.palettes.get(ed.palette.value) ?? [])];
  $('#draft-note').hidden = !saved;
  render(ed);
}

async function loadSheet(ed: Editor) {
  ed.preview?.destroy();
  ed.preview = createPreview($('#preview'), readAtlasSheet(await atlas(ed.sheet.value)));
  render(ed);
}

function wire(ed: Editor) {
  ed.sheet.addEventListener('change', () => void loadSheet(ed));
  ed.palette.addEventListener('change', () => loadPalette(ed));
  ed.derive.addEventListener('change', () => setColour(ed, 1, ed.colours[1]!));
  ed.snap.addEventListener('change', () =>
    ed.colours.forEach((hex, slot) => setColour(ed, slot, hex)),
  );
  $('#reset').addEventListener('click', () => {
    const drafts = readDrafts();
    delete drafts[ed.palette.value];
    writeDrafts(drafts);
    loadPalette(ed, true);
  });
  $('#copy').addEventListener('click', () => copyText($('#copy'), $('#json').textContent ?? ''));
}

async function main(art: SpriteArt) {
  const ed: Editor = {
    art,
    sheet: $<HTMLSelectElement>('#archetype'),
    palette: $<HTMLSelectElement>('#palette'),
    derive: $<HTMLInputElement>('#derive'),
    snap: $<HTMLInputElement>('#snap'),
    rows: [],
    colours: [],
    preview: null,
    draftId: null,
  };
  fillSelect(ed.sheet, art.sheets);
  fillSelect(ed.palette, [...art.palettes.keys()]);
  // ?sheet=&palette= opens a sheet in a palette (the Animal atlas links here).
  const asked = new URLSearchParams(location.search);
  const sheet = asked.get('sheet');
  const palette = asked.get('palette');
  if (sheet && art.sheets.includes(sheet)) ed.sheet.value = sheet;
  if (palette && art.palettes.has(palette)) ed.palette.value = palette;
  ed.rows = slotRows(
    $('#slots'),
    (slot, hex) => setColour(ed, slot, hex),
    (slot) => ed.colours[slot]!,
  );
  wire(ed);
  loadPalette(ed);
  await loadSheet(ed);
  await mountPaletteDrafts($('#drafts'), {
    edit(id, palette) {
      ed.draftId = id;
      ed.colours = [...palette];
      render(ed);
    },
    colours: (id) => (ed.draftId === id ? ed.colours : null),
  });
}

loadSpriteArt(loader)
  .then(main)
  .catch((error: unknown) => {
    $('#warnings').textContent = `Could not load the art data: ${String(error)}`;
  });
