// Allowed values for animal traits (animals.json "traits"). Like config/animals.ts,
// the lists are the source of truth: the types come from them and the validator
// checks data against them. Prompt templates will query these, so add a value
// here before using it in data.

export const ANIMAL_KINDS = ['group', 'species'] as const;
export type AnimalKind = (typeof ANIMAL_KINDS)[number];

export const ANIMAL_CLASSES = [
  'mammal',
  'bird',
  'reptile',
  'amphibian',
  'fish',
  'insect',
  'arachnid',
  'crustacean',
  'mollusc',
] as const;
export type AnimalClass = (typeof ANIMAL_CLASSES)[number];

export const DIETS = [
  'carnivore',
  'herbivore',
  'omnivore',
  'insectivore',
  'piscivore',
  'frugivore',
  'nectarivore',
  'filter-feeder',
  'scavenger',
] as const;
export type Diet = (typeof DIETS)[number];

export const HABITATS = [
  'forest',
  'rainforest',
  'grassland',
  'desert',
  'mountain',
  'polar',
  'tundra',
  'wetland',
  'freshwater',
  'ocean',
  'coast',
  'reef',
  'deep-sea',
  'cave',
  'urban',
  'farmland',
] as const;
export type Habitat = (typeof HABITATS)[number];

export const CONTINENTS = [
  'africa',
  'asia',
  'europe',
  'north-america',
  'south-america',
  'oceania',
  'antarctica',
] as const;
export type Continent = (typeof CONTINENTS)[number];

export const SOCIAL = ['solitary', 'pair', 'group'] as const;
export type Social = (typeof SOCIAL)[number];

export const ACTIVE_TIMES = ['day', 'night', 'dusk', 'any'] as const;
export type ActiveTime = (typeof ACTIVE_TIMES)[number];

/** Real-world size, for prompts ("smaller than a cat"); not the sprite size class. */
export const BODY_SIZES = ['tiny', 'small', 'medium', 'large', 'huge'] as const;
export type BodySize = (typeof BODY_SIZES)[number];

/**
 * Main body colours (v3 Step 5): only the colours most of the animal is, never
 * small markings. Drafted per species (db/colour-batches), so prompts like "a
 * mostly orange animal" have answers beyond the hand-made puzzles.
 */
export const COLOURS = [
  'black',
  'white',
  'grey',
  'brown',
  'red',
  'orange',
  'yellow',
  'green',
  'blue',
  'purple',
  'pink',
] as const;
export type Colour = (typeof COLOURS)[number];

/** Body patterns: what a player would name at a glance. */
export const PATTERNS = ['spots', 'stripes', 'bands', 'mask', 'plain', 'mottled'] as const;
export type Pattern = (typeof PATTERNS)[number];

/** Where a blue colour comes from: feather or scale structure, or a pigment. */
export const BLUE_SOURCES = ['structural', 'pigment'] as const;
export type BlueSource = (typeof BLUE_SOURCES)[number];

/** IUCN Red List categories, as Wikidata gives them (the real status, not the game's levels). */
export const IUCN_CODES = ['LC', 'NT', 'VU', 'EN', 'CR', 'EW', 'EX', 'DD'] as const;
export type IucnCode = (typeof IUCN_CODES)[number];
