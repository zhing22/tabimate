// The Animal atlas's top bar: search, class chips with counts, archetype,
// sprite source, palette source and review flag filters, sort, group by
// archetype, cell size, background, the CSV export and "Showing N of M".
import { ANIMAL_ATLAS, ANIMAL_FLAGS, PALETTE_SOURCES, SPRITE_SOURCES } from '@/config/animalAtlas';
import { SORTS, type AtlasQuery } from './filters';

export interface ControlsDeps {
  readonly archetypes: readonly string[];
  readonly biomes: readonly { readonly id: string; readonly name: string }[];
  change(partial: Partial<AtlasQuery>): void;
  csv(): void;
}

export interface Controls {
  /** Shows the query, the class counts and how many are shown. */
  update(
    query: AtlasQuery,
    classes: readonly [string, number][],
    shown: number,
    total: number,
  ): void;
}

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = '') =>
  Object.assign(document.createElement(tag), { className: cls, textContent: text });

function select(
  label: string,
  options: readonly (readonly [string, string])[],
  onChange: (v: string) => void,
) {
  const box = el('select');
  box.append(...options.map(([value, text]) => new Option(text, value)));
  box.addEventListener('change', () => onChange(box.value));
  const wrap = el('label', 'atlas-control', label);
  wrap.append(box);
  return { wrap, box };
}

const all = (values: readonly string[], none = 'all'): [string, string][] => [
  ['', none],
  ...values.map((v): [string, string] => [v, v]),
];

export function mountControls(bar: HTMLElement, deps: ControlsDeps): Controls {
  const search = Object.assign(el('input', 'atlas-search'), {
    type: 'search',
    placeholder: 'name or scientific name',
  });
  let typing: ReturnType<typeof setTimeout> | undefined;
  search.addEventListener('input', () => {
    clearTimeout(typing);
    typing = setTimeout(() => deps.change({ q: search.value }), ANIMAL_ATLAS.searchDelayMs);
  });
  const chips = el('div', 'atlas-chips');
  const arch = select('Archetype', all(deps.archetypes), (v) => deps.change({ arch: v }));
  const sprite = select('Sprite', all(SPRITE_SOURCES), (v) =>
    deps.change({ sprite: v as AtlasQuery['sprite'] }),
  );
  const palette = select('Palette', all(PALETTE_SOURCES), (v) =>
    deps.change({ palette: v as AtlasQuery['palette'] }),
  );
  const flags: [string, string][] = [
    ['', 'all'],
    ['any', 'any flag'],
    ['none', 'no flag'],
    ...ANIMAL_FLAGS.map((f): [string, string] => [f, f]),
  ];
  const flag = select('Review', flags, (v) => deps.change({ flag: v as AtlasQuery['flag'] }));
  const sort = select(
    'Sort',
    SORTS.map((s) => [s, s]),
    (v) => deps.change({ sort: v as AtlasQuery['sort'] }),
  );
  const group = Object.assign(el('input'), { type: 'checkbox' });
  group.addEventListener('change', () => deps.change({ group: group.checked }));
  const groupLabel = el('label', 'atlas-control', 'Group by archetype ');
  groupLabel.prepend(group);
  const size = select(
    'Size',
    ANIMAL_ATLAS.scales.map((s) => [String(s), `${s}x`]),
    (v) => deps.change({ size: Number(v) }),
  );
  const bg = select(
    'Background',
    [['cream', 'cream'], ...deps.biomes.map((b): [string, string] => [b.id, b.name])],
    (v) => deps.change({ bg: v }),
  );
  const csv = el('button', 'atlas-button', 'Download CSV');
  csv.type = 'button';
  csv.addEventListener('click', () => deps.csv());
  const status = el('span', 'atlas-status');
  const link = Object.assign(el('a', 'atlas-link', 'Sprite review →'), {
    href: '/dev/sprites.html',
  });
  const row = el('div', 'atlas-controls');
  row.append(
    search,
    arch.wrap,
    sprite.wrap,
    palette.wrap,
    flag.wrap,
    sort.wrap,
    groupLabel,
    size.wrap,
    bg.wrap,
    csv,
    link,
  );
  bar.append(row, chips, status);

  return {
    update(query, classes, shown, total) {
      if (document.activeElement !== search) search.value = query.q;
      arch.box.value = query.arch;
      sprite.box.value = query.sprite;
      palette.box.value = query.palette;
      flag.box.value = query.flag;
      sort.box.value = query.sort;
      group.checked = query.group;
      size.box.value = String(query.size);
      bg.box.value = query.bg;
      const chip = (value: string, text: string) => {
        const b = el('button', `atlas-chip${query.cls === value ? ' atlas-chip--on' : ''}`, text);
        b.type = 'button';
        b.addEventListener('click', () => deps.change({ cls: value }));
        return b;
      };
      const sum = classes.reduce((n, [, c]) => n + c, 0);
      chips.replaceChildren(
        chip('', `all ${sum.toLocaleString('en')}`),
        ...classes.map(([c, n]) => chip(c, `${c || 'no class'} ${n.toLocaleString('en')}`)),
      );
      status.textContent = `Showing ${shown.toLocaleString('en')} of ${total.toLocaleString('en')}`;
    },
  };
}
