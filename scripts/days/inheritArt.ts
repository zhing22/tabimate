// Art for every database animal (v3 Step 6; taxa mapped to archetypes in v3
// Step 10). Hand-set art (curated.json, from animals.json) is kept; any other
// animal takes the look of whatever is nearest above it: an animal with
// hand-set art (a beetle species looks like the "beetle" group) or a taxon
// db/archetypes.json maps to a sheet ("Lepidoptera": "butterfly"); with
// neither, its class's look (config/animalArt.ts), then 'animal'. Pure.
import { CLASS_ART, DEFAULT_ART, SPRITE_SIZE_FOR_BODY } from '../../src/config/animalArt.ts';
import type { Movement, SizeClass } from '../../src/config/animals.ts';
import type { HexColour } from '../../src/config/colour.ts';
import type { AnimalClass, BodySize } from '../../src/config/traits.ts';
import { EMPTY_ARCHETYPE_MAP, type ArchetypeMap } from './archetypeMap.ts';

export interface Art {
  readonly archetype: string;
  readonly movement: Movement;
  readonly size: SizeClass;
  readonly tint: HexColour;
  readonly emoji: string;
  readonly palette?: string;
  readonly shinyPalette?: string;
  readonly paletteOverride?: Readonly<Record<string, HexColour>>;
}

export interface ArtNode {
  readonly id: string;
  readonly parent?: string | undefined;
  readonly representative?: string | undefined;
  readonly class?: AnimalClass | undefined;
  readonly bodySize?: BodySize | undefined;
  /** Its scientific name, for db/archetypes.json. */
  readonly scientific?: string | undefined;
  /** Hand-set art; an animal has its own look only when the archetype is set. */
  readonly own?: Partial<Art> | undefined;
}

const hasOwn = (node: ArtNode | undefined): node is ArtNode & { own: Art } =>
  node?.own?.archetype !== undefined;

/** What an animal takes its look from: a hand-set ancestor, or a taxon in db/archetypes.json. */
type Source = { readonly own: ArtNode & { own: Art } } | { readonly mapped: string } | null;

/**
 * The nearest source at or above this animal (its own hand-set art aside):
 * walking up, the first animal with hand-set art or whose taxon is mapped.
 */
function nearestSource(
  node: ArtNode,
  nodes: ReadonlyMap<string, ArtNode>,
  map: ArchetypeMap,
): Source {
  const seen = new Set<string>();
  for (let n: ArtNode | undefined = node; n && !seen.has(n.id); n = nodes.get(n.parent ?? '')) {
    if (n !== node && hasOwn(n)) return { own: n };
    const mapped = n.scientific === undefined ? undefined : map.taxa.get(n.scientific);
    if (mapped) return { mapped };
    seen.add(n.id);
  }
  return null;
}

/** A palette to borrow: the ancestor's own, else its representative's. */
function borrowedPalette(from: ArtNode & { own: Art }, nodes: ReadonlyMap<string, ArtNode>) {
  if (from.own.palette) return from.own.palette;
  const rep = nodes.get(from.representative ?? '');
  return rep?.own?.palette;
}

/** The archetype and look an animal without hand-set art borrows, and a palette if it borrows one. */
function borrowed(node: ArtNode, nodes: ReadonlyMap<string, ArtNode>, map: ArchetypeMap) {
  const source = nearestSource(node, nodes, map);
  const classArt = node.class ? CLASS_ART[node.class] : DEFAULT_ART;
  if (source && 'own' in source) {
    const look = source.own.own;
    return {
      archetype: look.archetype,
      look,
      palette: borrowedPalette(source.own, nodes),
      classArt,
    };
  }
  const archetype = source ? source.mapped : classArt.archetype;
  return { archetype, look: map.defaults.get(archetype) ?? classArt, palette: undefined, classArt };
}

/**
 * One animal's art: its own (hand-set); else the nearest hand-set ancestor's
 * look or the archetype of the nearest mapped taxon; else its class's, else
 * DEFAULT_ART ('animal'). Without a palette of its own or borrowed, it takes
 * its archetype's default (archetypeMap.ts), so it still draws as a sprite.
 */
export function artFor(
  node: ArtNode,
  nodes: ReadonlyMap<string, ArtNode>,
  map: ArchetypeMap = EMPTY_ARCHETYPE_MAP,
): Art {
  const withDefault = (art: Art): Art => {
    const palette = art.palette ?? map.defaults.get(art.archetype)?.palette;
    return palette ? { ...art, palette } : art;
  };
  if (hasOwn(node)) return withDefault(node.own);
  const { archetype, look, palette, classArt } = borrowed(node, nodes, map);
  const size = 'size' in look ? look.size : classArt.size;
  return withDefault({
    archetype,
    movement: look.movement,
    size: node.bodySize ? SPRITE_SIZE_FOR_BODY[node.bodySize] : size,
    tint: look.tint,
    emoji: look.emoji,
    ...(palette ? { palette } : {}),
  });
}
