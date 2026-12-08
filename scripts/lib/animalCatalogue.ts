// The Animal atlas's catalogue (npm run art:catalogue): every database animal
// as the atlas shows it. Pure; scripts/art/catalogue.ts reads the database and
// writes the file (src/dev/animalAtlas/catalogueFormat.ts packs it).
import type { PaletteSourceKind, SpriteSourceKind } from '../../src/config/animalAtlas.ts';
import type { AtlasAnimal, AtlasMovement } from '../../src/dev/animalAtlas/catalogueFormat.ts';

/** One animal's art as the database resolves it (scripts/days/inheritArt.ts). */
export interface ArtOf {
  readonly archetype: string;
  readonly movement: AtlasMovement;
  readonly palette?: string | undefined;
  readonly paletteOverride?: Readonly<Record<string, string>> | undefined;
}

export interface CatalogueSource {
  readonly id: string;
  readonly kind: 'species' | 'group';
  readonly display: string;
  readonly scientific?: string | undefined;
  readonly class?: string | undefined;
  readonly family?: string | undefined;
  readonly art: ArtOf;
  /** The art was set by a person on this animal itself (curated.json), not borrowed. */
  readonly ownArchetype: boolean;
  readonly ownPalette: boolean;
  /** A palette draft waits for it (art/palette-drafts.json). */
  readonly draft: boolean;
  /** The sheet its class falls back on (config/animalArt.ts), or DEFAULT_ART's. */
  readonly classArchetype: string;
  readonly popularity: readonly number[];
  readonly wiki?: string | undefined;
  readonly emoji: string;
  readonly colours?: readonly string[] | undefined;
  readonly pattern?: readonly string[] | undefined;
}

/**
 * Where an animal's sprite comes from: its class's fallback sheet ('class');
 * a species' own sheet, set on it ('bespoke'); else a sheet borrowed from a
 * group or taxon above it, or a group's own family sheet ('family').
 */
export function spriteSourceOf(
  s: Pick<CatalogueSource, 'kind' | 'ownArchetype' | 'classArchetype'>,
  archetype: string,
): SpriteSourceKind {
  if (archetype === s.classArchetype) return 'class';
  return s.kind === 'species' && s.ownArchetype ? 'bespoke' : 'family';
}

/**
 * Where its colours come from: its own palette ('own'); else a draft waiting
 * for review ('draft'); else one borrowed from above or its sheet's default
 * ('seeded'); else none at all (drawn as its emoji).
 */
export function paletteSourceOf(
  s: Pick<CatalogueSource, 'ownPalette' | 'draft'>,
  palette: string | undefined,
): PaletteSourceKind {
  if (s.ownPalette && palette) return 'own';
  if (s.draft) return 'draft';
  return palette ? 'seeded' : 'none';
}

/** Each animal's rank by popularity ([pageviews, sitelinks], higher first; ties by id): 1 is the best known. */
export function popularityRanks(
  animals: readonly { readonly id: string; readonly popularity: readonly number[] }[],
): Map<string, number> {
  const order = [...animals].sort((a, b) => {
    for (let i = 0; i < Math.max(a.popularity.length, b.popularity.length); i++) {
      const d = (b.popularity[i] ?? -1) - (a.popularity[i] ?? -1);
      if (d) return d;
    }
    return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
  });
  return new Map(order.map((a, i) => [a.id, i + 1]));
}

export interface TaxonNode {
  readonly parent?: string | null | undefined;
  readonly rank?: string | null | undefined;
  readonly scientific?: string | null | undefined;
}

/** The scientific name of the nearest family above an animal (or itself), if any. */
export function familyOf(id: string, taxa: ReadonlyMap<string, TaxonNode>): string | undefined {
  const seen = new Set<string>();
  for (let n = taxa.get(id); n; n = taxa.get(n.parent ?? '')) {
    if (n.rank === 'family' && n.scientific) return n.scientific;
    const next = n.parent ?? '';
    if (seen.has(next)) return undefined;
    seen.add(next);
  }
  return undefined;
}

/**
 * One animal as the atlas shows it. A group is drawn as the game draws it:
 * with its representative's sheet and colours, made plainer.
 */
export function atlasAnimal(
  s: CatalogueSource,
  rank: number,
  representative?: CatalogueSource,
): AtlasAnimal {
  const drawn = s.kind === 'group' && representative ? representative : s;
  const art = drawn.art;
  return {
    id: s.id,
    kind: s.kind,
    display: s.display,
    scientific: s.scientific ?? '',
    class: s.class ?? '',
    family: s.family ?? '',
    archetype: art.archetype,
    palette: art.palette ?? '',
    override: art.paletteOverride ? JSON.stringify(art.paletteOverride) : '',
    plain: drawn !== s,
    movement: s.art.movement,
    sprite: spriteSourceOf(drawn, art.archetype),
    paletteSource: paletteSourceOf(drawn, art.palette),
    colours: s.colours ?? [],
    pattern: s.pattern ?? [],
    rank,
    wiki: s.wiki ?? '',
    emoji: s.emoji,
  };
}
