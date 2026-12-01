// How a database animal without hand-set art looks (v3 Step 6). It takes its
// nearest ancestor's art (scripts/days/inheritArt.ts); with none, its class's
// look from here. Archetypes named here must have a sheet (or draw as emoji).
import type { Movement, SizeClass } from './animals';
import type { HexColour } from './colour';
import type { AnimalClass, BodySize } from './traits';

export interface ClassArt {
  readonly archetype: string;
  readonly movement: Movement;
  readonly size: SizeClass;
  readonly tint: HexColour;
  readonly emoji: string;
}

export const CLASS_ART: Readonly<Record<AnimalClass, ClassArt>> = {
  mammal: { archetype: 'mammal', movement: 'land', size: 'M', tint: '#8a6a4a', emoji: '🐾' },
  bird: { archetype: 'songbird', movement: 'sky', size: 'S', tint: '#6a8ab0', emoji: '🐦' },
  reptile: { archetype: 'reptile', movement: 'land', size: 'M', tint: '#6a8a4a', emoji: '🦎' },
  amphibian: { archetype: 'amphibian', movement: 'land', size: 'S', tint: '#5aa05a', emoji: '🐸' },
  fish: { archetype: 'fish', movement: 'water', size: 'M', tint: '#4a7ab0', emoji: '🐟' },
  insect: { archetype: 'insect', movement: 'land', size: 'S', tint: '#b0904a', emoji: '🐛' },
  arachnid: { archetype: 'spider', movement: 'land', size: 'S', tint: '#5a4a4a', emoji: '🕷️' },
  crustacean: {
    archetype: 'crustacean',
    movement: 'land',
    size: 'S',
    tint: '#c0603a',
    emoji: '🦀',
  },
  mollusc: { archetype: 'mollusc', movement: 'water', size: 'S', tint: '#9a7aa0', emoji: '🐚' },
};

/** An animal with no class and no ancestor with art. */
export const DEFAULT_ART: ClassArt = {
  archetype: 'animal',
  movement: 'land',
  size: 'M',
  tint: '#808080',
  emoji: '🐾',
};

/** The sprite size for a known body size; otherwise the inherited one. */
export const SPRITE_SIZE_FOR_BODY: Readonly<Record<BodySize, SizeClass>> = {
  tiny: 'S',
  small: 'S',
  medium: 'M',
  large: 'L',
  huge: 'L',
};
