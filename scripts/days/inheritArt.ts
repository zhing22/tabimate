// Art for every database animal (v3 Step 6). Hand-set art (curated.json, from
// animals.json) is kept; any other animal takes the look of its nearest
// ancestor with hand-set art (a beetle species looks like the "beetle" group),
// its colours from that ancestor's palette or, for a group, its
// representative's; with no such ancestor, its class's look (config/animalArt.ts).
// Pure.
import { CLASS_ART, DEFAULT_ART, SPRITE_SIZE_FOR_BODY } from '../../src/config/animalArt.ts';
import type { Movement, SizeClass } from '../../src/config/animals.ts';
import type { HexColour } from '../../src/config/colour.ts';
import type { AnimalClass, BodySize } from '../../src/config/traits.ts';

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
  /** Hand-set art; an animal has its own look only when the archetype is set. */
  readonly own?: Partial<Art> | undefined;
}

const hasOwn = (node: ArtNode | undefined): node is ArtNode & { own: Art } =>
  node?.own?.archetype !== undefined;

/** The nearest animal above this one with hand-set art, or null. */
function artAncestor(
  node: ArtNode,
  nodes: ReadonlyMap<string, ArtNode>,
): (ArtNode & { own: Art }) | null {
  const seen = new Set([node.id]);
  for (let p = nodes.get(node.parent ?? ''); p && !seen.has(p.id); p = nodes.get(p.parent ?? '')) {
    if (hasOwn(p)) return p;
    seen.add(p.id);
  }
  return null;
}

/** A palette to borrow: the ancestor's own, else its representative's. */
function borrowedPalette(from: ArtNode & { own: Art }, nodes: ReadonlyMap<string, ArtNode>) {
  if (from.own.palette) return from.own.palette;
  const rep = nodes.get(from.representative ?? '');
  return rep?.own?.palette;
}

/** One animal's art: its own, inherited, or its class's. */
export function artFor(node: ArtNode, nodes: ReadonlyMap<string, ArtNode>): Art {
  if (hasOwn(node)) return node.own;
  const from = artAncestor(node, nodes);
  const base = from?.own ?? (node.class ? CLASS_ART[node.class] : DEFAULT_ART);
  const palette = from ? borrowedPalette(from, nodes) : undefined;
  return {
    archetype: base.archetype,
    movement: base.movement,
    size: node.bodySize ? SPRITE_SIZE_FOR_BODY[node.bodySize] : base.size,
    tint: base.tint,
    emoji: base.emoji,
    ...(palette ? { palette } : {}),
  };
}
