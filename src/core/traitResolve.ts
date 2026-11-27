// Traits by inheritance (v3 Step 5): an animal's traits come from, per trait
// and in this order, its curated (hand-written) traits, then source data
// (IUCN, EltonTraits, Wikidata ranges, colour drafts) in the order given, then
// the nearest ancestor taxon with a rule for that trait, then rules further up.
// So "Aves: legs 2" reaches every bird unless a nearer rule ("Spheniscidae:
// flies false") or a source says otherwise. Pure; every trait records where it
// came from, so gaps and guesses stay visible.
import type { AnimalTraits } from './types';

/** One trait's origin: curated, a named source, or the rule of the taxon `qid`. */
export type TraitOrigin =
  | { readonly kind: 'curated' }
  | { readonly kind: 'source'; readonly source: string }
  | { readonly kind: 'rule'; readonly qid: string };

/** Some traits, from one origin. */
export interface TraitLayer {
  readonly origin: TraitOrigin;
  readonly traits: AnimalTraits;
}

export interface ResolveInput {
  /** The animal's ancestors' QIDs, nearest first (its parent, then up to its root). */
  readonly ancestors: readonly string[];
  /** Rules by taxon QID: traits every animal below that taxon inherits. */
  readonly rules: ReadonlyMap<string, AnimalTraits>;
  /** Source data for this animal, most trusted first. */
  readonly sources: readonly { readonly source: string; readonly traits: AnimalTraits }[];
  readonly curated?: AnimalTraits | undefined;
  /** The animal's own QID: a rule on the taxon itself counts as its nearest. */
  readonly qid?: string;
}

export interface Resolved {
  readonly traits: AnimalTraits;
  /** Where each trait came from. */
  readonly from: Readonly<Partial<Record<keyof AnimalTraits, TraitOrigin>>>;
}

/** The layers in precedence order: curated, sources, then rules nearest first. */
export function traitLayers(input: ResolveInput): TraitLayer[] {
  const taxa = input.qid === undefined ? input.ancestors : [input.qid, ...input.ancestors];
  return [
    ...(input.curated ? [{ origin: { kind: 'curated' } as const, traits: input.curated }] : []),
    ...input.sources.map((s) => ({
      origin: { kind: 'source', source: s.source } as const,
      traits: s.traits,
    })),
    ...taxa.flatMap((qid) => {
      const traits = input.rules.get(qid);
      return traits ? [{ origin: { kind: 'rule', qid } as const, traits }] : [];
    }),
  ];
}

/** Per trait, the first layer that has it wins. Unknown stays unknown (absent). */
export function resolveTraits(input: ResolveInput): Resolved {
  const traits: Record<string, unknown> = {};
  const from: Record<string, TraitOrigin> = {};
  for (const layer of traitLayers(input)) {
    for (const [key, value] of Object.entries(layer.traits)) {
      if (value === undefined || key in traits) continue;
      traits[key] = value;
      from[key] = layer.origin;
    }
  }
  return { traits, from };
}

/** A short label for an origin, for reports: "curated", "eltontraits", "rule:Q5113". */
export const originLabel = (origin: TraitOrigin): string =>
  origin.kind === 'curated'
    ? 'curated'
    : origin.kind === 'source'
      ? origin.source
      : `rule:${origin.qid}`;

/**
 * Traits that only apply alongside another: a rule can say where a taxon's
 * blue comes from ("Aves: structural"), but an animal has a blue source only
 * when its colours include blue. Drops the ones that don't apply.
 */
export function dropInapplicable(resolved: Resolved): Resolved {
  if (resolved.traits.blueSource === undefined || resolved.traits.colours?.includes('blue')) {
    return resolved;
  }
  const traits = { ...resolved.traits };
  const from = { ...resolved.from };
  delete traits.blueSource;
  delete from.blueSource;
  return { traits, from };
}
