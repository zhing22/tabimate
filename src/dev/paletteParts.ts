// Dev only (dev/palettes.html): the palette editor's pieces. Edits kept in
// this browser until they match palettes.json again, the outline's contrast
// against every biome, and the six slot rows (a colour picker and a hex box).
import { BIOMES } from '@/config/biomes';
import type { HexColour } from '@/config/colour';
import { contrastRatio } from '@/scene/sprites/paletteUtils';

const SLOTS = ['Outline', 'Base', 'Shadow', 'Highlight', 'Accent', 'Eye'] as const;
const DRAFTS_KEY = 'tabimate.dev.paletteDrafts';
/** Below this the outline melts into the background behind it. */
const MIN_OUTLINE_CONTRAST = 1.8;

type Drafts = Record<string, HexColour[]>;

export function readDrafts(): Drafts {
  try {
    return JSON.parse(localStorage.getItem(DRAFTS_KEY) ?? '{}') as Drafts;
  } catch {
    return {};
  }
}

export function writeDrafts(drafts: Drafts) {
  try {
    localStorage.setItem(DRAFTS_KEY, JSON.stringify(drafts));
  } catch {
    // Private mode or full: drafts are a convenience, editing still works.
  }
}

/** Every biome sky and ground the outline is too close to. */
export function outlineWarnings(outline: HexColour): string[] {
  return BIOMES.flatMap((biome) =>
    (['skyBottom', 'ground'] as const).flatMap((where) => {
      const ratio = contrastRatio(outline, biome.palette[where]);
      const place = where === 'ground' ? 'ground' : 'sky';
      return ratio < MIN_OUTLINE_CONTRAST
        ? [`Outline is hard to see on ${biome.name} ${place} (${ratio.toFixed(2)}:1)`]
        : [];
    }),
  );
}

export interface SlotRow {
  readonly picker: HTMLInputElement;
  readonly text: HTMLInputElement;
}

/** The six slot rows in `root`: a pick or a valid hex sets a slot; a bad hex goes back. */
export function slotRows(
  root: HTMLElement,
  set: (slot: number, hex: HexColour) => void,
  current: (slot: number) => HexColour,
): SlotRow[] {
  return SLOTS.map((label, slot) => {
    const picker = Object.assign(document.createElement('input'), { type: 'color' });
    const text = Object.assign(document.createElement('input'), {
      type: 'text',
      size: 8,
      spellcheck: false,
    });
    const row = document.createElement('label');
    row.className = 'slot';
    row.append(`${slot} ${label}`, picker, text);
    root.append(row);
    picker.addEventListener('input', () => set(slot, picker.value as HexColour));
    text.addEventListener('change', () => {
      if (/^#[0-9a-f]{6}$/i.test(text.value)) set(slot, text.value.toLowerCase() as HexColour);
      else text.value = current(slot);
    });
    return { picker, text };
  });
}

export function fillSelect(select: HTMLSelectElement, options: readonly string[]) {
  select.replaceChildren(...options.map((name) => new Option(name, name)));
}

/** Copies the text, saying on the button whether it worked, then reading as it did. */
export function copyText(button: HTMLElement, text: string) {
  const label = button.textContent;
  void navigator.clipboard.writeText(text).then(
    () => (button.textContent = 'Copied!'),
    () => (button.textContent = 'Select the text below to copy'),
  );
  setTimeout(() => (button.textContent = label), 1500);
}
