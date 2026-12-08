// The Animal atlas's query (dev/animals.html): what the controls ask for,
// kept in the URL so a view can be shared and reloaded. Pure and tested
// (filters.test.ts).
import {
  ANIMAL_ATLAS,
  ANIMAL_FLAGS,
  PALETTE_SOURCES,
  SPRITE_SOURCES,
  type AnimalFlag,
  type PaletteSourceKind,
  type SpriteSourceKind,
} from '../../config/animalAtlas';

export const SORTS = ['popularity', 'az', 'archetype'] as const;
export type AtlasSort = (typeof SORTS)[number];
export type FlagFilter = '' | 'any' | 'none' | AnimalFlag;

export interface AtlasQuery {
  readonly q: string;
  readonly cls: string;
  readonly arch: string;
  readonly sprite: '' | SpriteSourceKind;
  readonly palette: '' | PaletteSourceKind;
  readonly flag: FlagFilter;
  readonly sort: AtlasSort;
  readonly group: boolean;
  readonly size: number;
  /** 'cream', or a biome's id. */
  readonly bg: string;
  /** The first animal in view (its place in the list shown). */
  readonly at: number;
  /** The animal whose detail is open. */
  readonly open: string;
}

export const DEFAULT_QUERY: AtlasQuery = {
  q: '',
  cls: '',
  arch: '',
  sprite: '',
  palette: '',
  flag: '',
  sort: 'popularity',
  group: false,
  size: 2,
  bg: 'cream',
  at: 0,
  open: '',
};

const oneOf = <T extends string>(
  value: string | null,
  all: readonly T[],
  fallback: T | '',
): T | '' => (all.includes(value as T) ? (value as T) : fallback);

export function readQuery(params: URLSearchParams): AtlasQuery {
  const d = DEFAULT_QUERY;
  const size = Number(params.get('size'));
  const at = Number(params.get('at'));
  const flag = params.get('flag');
  return {
    q: params.get('q') ?? d.q,
    cls: params.get('class') ?? d.cls,
    arch: params.get('arch') ?? d.arch,
    sprite: oneOf(params.get('sprite'), SPRITE_SOURCES, ''),
    palette: oneOf(params.get('palette'), PALETTE_SOURCES, ''),
    flag: flag === 'any' || flag === 'none' ? flag : oneOf(flag, ANIMAL_FLAGS, ''),
    sort: oneOf(params.get('sort'), SORTS, d.sort) || d.sort,
    group: params.get('group') === '1',
    size: (ANIMAL_ATLAS.scales as readonly number[]).includes(size) ? size : d.size,
    bg: params.get('bg') ?? d.bg,
    at: Number.isInteger(at) && at > 0 ? at : 0,
    open: params.get('open') ?? d.open,
  };
}

/** The query as URL parameters, leaving out what is the default. */
export function writeQuery(query: AtlasQuery): URLSearchParams {
  const d = DEFAULT_QUERY;
  const params = new URLSearchParams();
  const put = (name: string, value: string, fallback: string) => {
    if (value !== fallback) params.set(name, value);
  };
  put('q', query.q, d.q);
  put('class', query.cls, d.cls);
  put('arch', query.arch, d.arch);
  put('sprite', query.sprite, d.sprite);
  put('palette', query.palette, d.palette);
  put('flag', query.flag, d.flag);
  put('sort', query.sort, d.sort);
  put('group', query.group ? '1' : '', '');
  put('size', String(query.size), String(d.size));
  put('bg', query.bg, d.bg);
  put('at', String(query.at), '0');
  put('open', query.open, d.open);
  return params;
}
