// The Animal atlas's catalogue file (art/catalogue.json), shared by its
// builder (scripts/art/catalogue.ts) and the page, so the two can't drift.
// Some 80,000 animals: written as rows of values, strings that repeat (class,
// family, archetype, palette, colours, pattern) as indexes into tables, and a
// Wikipedia title that only repeats the name as a one-character code.
// Relative imports only, so the builder (tsx) and the page (Vite) share it.
import {
  PALETTE_SOURCES,
  SPRITE_SOURCES,
  type PaletteSourceKind,
  type SpriteSourceKind,
} from '../../config/animalAtlas';

export type AtlasMovement = 'land' | 'sky' | 'water';
const MOVEMENTS: readonly AtlasMovement[] = ['land', 'sky', 'water'];

/** One animal as the atlas shows it: what it is and how it is drawn. */
export interface AtlasAnimal {
  readonly id: string;
  readonly kind: 'species' | 'group';
  readonly display: string;
  readonly scientific: string;
  readonly class: string;
  /** Its family's scientific name, if a kept family is above it. */
  readonly family: string;
  /** The sheet it draws with (a group: its representative's). */
  readonly archetype: string;
  /** The palette it draws with; empty when there is none (drawn as its emoji). */
  readonly palette: string;
  /** Per-slot palette tweaks, as JSON; empty when none. */
  readonly override: string;
  /** A group, drawn in its representative's colours made plainer. */
  readonly plain: boolean;
  readonly movement: AtlasMovement;
  readonly sprite: SpriteSourceKind;
  readonly paletteSource: PaletteSourceKind;
  readonly colours: readonly string[];
  readonly pattern: readonly string[];
  /** 1 is the best known. */
  readonly rank: number;
  /** The English Wikipedia article's URL, if there is one. */
  readonly wiki: string;
  readonly emoji: string;
}

const TABLES = [
  'class',
  'family',
  'archetype',
  'palette',
  'override',
  'colours',
  'pattern',
] as const;
type TableName = (typeof TABLES)[number];

/** A row: id, kind, display, scientific, then table indexes and codes (see packRow). */
export type CatalogueRow = readonly (string | number)[];

export interface CatalogueFile {
  readonly builtAt: string;
  readonly count: number;
  readonly tables: Readonly<Record<TableName, readonly string[]>>;
  readonly rows: readonly CatalogueRow[];
}

const WIKI = 'https://en.wikipedia.org/wiki/';
/** The article title is the name (~) or the scientific name (^) with underscores. */
const asTitle = (name: string) => name.replace(/ /g, '_');

function wikiCode({ wiki, display, scientific }: AtlasAnimal): string {
  if (!wiki.startsWith(WIKI)) return '';
  const title = decodeURIComponent(wiki.slice(WIKI.length));
  if (title === asTitle(display)) return '~';
  if (scientific && title === asTitle(scientific)) return '^';
  return title;
}

function wikiOf(code: string, display: string, scientific: string): string {
  if (!code) return '';
  const title = code === '~' ? asTitle(display) : code === '^' ? asTitle(scientific) : code;
  return WIKI + encodeURIComponent(title).replace(/%2F/g, '/');
}

/** Each table's strings, and a way to number them as they are met. */
function tables() {
  const lists = Object.fromEntries(TABLES.map((t) => [t, [] as string[]])) as Record<
    TableName,
    string[]
  >;
  const seen = Object.fromEntries(TABLES.map((t) => [t, new Map<string, number>()])) as Record<
    TableName,
    Map<string, number>
  >;
  const index = (table: TableName, value: string) => {
    let i = seen[table].get(value);
    if (i === undefined) seen[table].set(value, (i = lists[table].push(value) - 1));
    return i;
  };
  return { lists, index };
}

export function packCatalogue(animals: readonly AtlasAnimal[], builtAt: string): CatalogueFile {
  const { lists, index } = tables();
  const rows = animals.map((a): CatalogueRow => [
    a.id,
    a.kind === 'group' ? 1 : 0,
    a.display,
    a.scientific,
    index('class', a.class),
    index('family', a.family),
    index('archetype', a.archetype),
    index('palette', a.palette),
    index('override', a.override),
    a.plain ? 1 : 0,
    MOVEMENTS.indexOf(a.movement),
    SPRITE_SOURCES.indexOf(a.sprite),
    PALETTE_SOURCES.indexOf(a.paletteSource),
    index('colours', a.colours.join(',')),
    index('pattern', a.pattern.join(',')),
    a.rank,
    wikiCode(a),
    a.emoji,
  ]);
  return { builtAt, count: rows.length, tables: lists, rows };
}

const list = (joined: string) => (joined ? joined.split(',') : []);

export function unpackCatalogue(file: CatalogueFile): AtlasAnimal[] {
  const t = file.tables;
  return file.rows.map((r) => {
    const [id, kind, display, scientific, cls, family, archetype, palette, override] = r;
    const [plain, movement, sprite, paletteSource, colours, pattern, rank, wiki, emoji] =
      r.slice(9);
    return {
      id: String(id),
      kind: kind === 1 ? 'group' : 'species',
      display: String(display),
      scientific: String(scientific),
      class: t.class[Number(cls)] ?? '',
      family: t.family[Number(family)] ?? '',
      archetype: t.archetype[Number(archetype)] ?? '',
      palette: t.palette[Number(palette)] ?? '',
      override: t.override[Number(override)] ?? '',
      plain: plain === 1,
      movement: MOVEMENTS[Number(movement)] ?? 'land',
      sprite: SPRITE_SOURCES[Number(sprite)] ?? 'class',
      paletteSource: PALETTE_SOURCES[Number(paletteSource)] ?? 'none',
      colours: list(t.colours[Number(colours)] ?? ''),
      pattern: list(t.pattern[Number(pattern)] ?? ''),
      rank: Number(rank),
      wiki: wikiOf(String(wiki), String(display), String(scientific)),
      emoji: String(emoji),
    };
  });
}
