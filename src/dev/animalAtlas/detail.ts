// The Animal atlas's detail panel: the animal walking at game scale on a
// chosen biome, its palette's swatches with hex codes, its sheet, sources and
// traits, its Wikipedia link, links to the palette editor and the sprite
// review, and flags (art/animal-review.json) saved through the dev server.
import { ANIMAL_FLAGS, type AnimalFlag } from '@/config/animalAtlas';
import type { Palette } from '@/config/render';
import type { Portraits } from '@/core/portrait';
import { portrait } from '@/ui/components/portrait';
import type { AtlasAnimal } from './catalogueFormat';
import type { Looks } from './looks';

export interface DetailDeps {
  readonly portraits: Portraits;
  readonly looks: Looks;
  readonly palettes: ReadonlyMap<string, Palette>;
  readonly tiers: ReadonlyMap<string, string>;
  readonly stages: ReadonlyMap<string, string>;
  readonly biomes: readonly { readonly id: string; readonly name: string }[];
  readonly review: (id: string) => { flags: readonly AnimalFlag[]; note?: string };
  save(id: string, flags: AnimalFlag[], note: string): Promise<string>;
  close(): void;
}

const SLOTS = ['outline', 'base', 'shadow', 'highlight', 'accent', 'eye'];
const SCALE = 3;

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = '') =>
  Object.assign(document.createElement(tag), { className: cls, textContent: text });

function swatches(a: AtlasAnimal, palettes: ReadonlyMap<string, Palette>): HTMLElement {
  const box = el('div', 'atlas-swatches');
  const base = palettes.get(a.palette);
  if (!base) return Object.assign(box, { textContent: 'No palette: drawn as its emoji.' });
  const override = (a.override ? JSON.parse(a.override) : {}) as Record<string, string>;
  base.forEach((hex, slot) => {
    const colour = override[slot] ?? hex;
    const swatch = el('span', 'atlas-swatch');
    swatch.style.background = colour;
    const item = el('span', 'atlas-swatch-item');
    item.append(swatch, el('span', '', `${SLOTS[slot]} ${colour}`));
    box.append(item);
  });
  if (a.plain) box.append(el('p', 'atlas-note', 'A group: drawn in these colours, made plainer.'));
  return box;
}

function facts(a: AtlasAnimal, tiers: ReadonlyMap<string, string>): HTMLElement {
  const dl = el('dl', 'atlas-facts');
  const row = (term: string, value: string | Node) => {
    const dd = el('dd');
    dd.append(value);
    dl.append(el('dt', '', term), dd);
  };
  row('Archetype', `${a.archetype} (${tiers.get(a.archetype) ?? 'no sheet'} sheet)`);
  row('Sprite', a.sprite);
  row('Palette', `${a.palette || 'none'} (${a.paletteSource})`);
  row('Class', a.class || '—');
  row('Family', a.family || '—');
  row('Colours', a.colours.join(', ') || '—');
  row('Pattern', a.pattern.join(', ') || '—');
  row('Popularity', `#${a.rank.toLocaleString('en')}`);
  row(
    'Wikipedia',
    a.wiki ? Object.assign(el('a', '', 'article'), { href: a.wiki, target: '_blank' }) : '—',
  );
  return dl;
}

function stage(a: AtlasAnimal, deps: DetailDeps, biome: string): HTMLElement {
  const box = el('figure', 'atlas-stage');
  box.style.backgroundImage = `url("${deps.stages.get(biome) ?? ''}")`;
  const look = deps.looks.of(a.id);
  box.append(
    look
      ? portrait(look, false, { scale: SCALE, portraits: deps.portraits, walking: true })
      : el('span', 'atlas-emoji', a.emoji),
  );
  return box;
}

function flagForm(a: AtlasAnimal, deps: DetailDeps): HTMLElement {
  const form = el('form', 'atlas-flags');
  const current = deps.review(a.id);
  const boxes = ANIMAL_FLAGS.map((flag) => {
    const box = Object.assign(el('input'), {
      type: 'checkbox',
      checked: current.flags.includes(flag),
    });
    const label = el('label', '', ` ${flag}`);
    label.prepend(box);
    form.append(label);
    return [flag, box] as const;
  });
  const note = Object.assign(el('input', 'atlas-note-input'), {
    placeholder: 'note',
    value: current.note ?? '',
  });
  const status = el('span', 'atlas-status');
  const save = Object.assign(el('button', 'atlas-button', 'Save flags'), { type: 'submit' });
  form.append(note, save, status);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const flags = boxes.filter(([, b]) => b.checked).map(([f]) => f);
    void deps.save(a.id, flags, note.value).then((message) => (status.textContent = message));
  });
  return form;
}

export function mountDetail(panel: HTMLElement, deps: DetailDeps) {
  let biome = deps.biomes[0]?.id ?? '';
  return {
    show(a: AtlasAnimal) {
      const close = Object.assign(el('button', 'atlas-close', '×'), {
        type: 'button',
        title: 'Close',
      });
      close.addEventListener('click', () => deps.close());
      const biomes = el('select');
      biomes.append(...deps.biomes.map((b) => new Option(b.name, b.id)));
      biomes.value = biome;
      const head = el('header', 'atlas-detail__head');
      head.append(el('h2', '', a.display), close);
      const scene = el('div');
      scene.append(stage(a, deps, biome));
      biomes.addEventListener('change', () => {
        biome = biomes.value;
        scene.replaceChildren(stage(a, deps, biome));
      });
      const links = el('p', 'atlas-links');
      const editor = `/dev/palettes.html?sheet=${encodeURIComponent(a.archetype)}&palette=${encodeURIComponent(a.palette)}`;
      links.append(
        Object.assign(el('a', 'atlas-button', 'Open in palette editor'), {
          href: editor,
          target: '_blank',
        }),
        Object.assign(el('a', 'atlas-button', 'Open its sheet in sprite review'), {
          href: `/dev/sprites.html?search=${encodeURIComponent(a.archetype)}`,
          target: '_blank',
        }),
      );
      panel.replaceChildren(
        head,
        el('p', 'atlas-sci', a.scientific),
        biomes,
        scene,
        swatches(a, deps.palettes),
        facts(a, deps.tiers),
        links,
        flagForm(a, deps),
      );
      panel.hidden = false;
    },
    hide() {
      panel.hidden = true;
      panel.replaceChildren();
    },
  };
}
