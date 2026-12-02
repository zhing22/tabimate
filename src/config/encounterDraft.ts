// Drafting a day's encounters (v3 Step 9, scripts/draft-encounters.ts and the
// day editor): build-time settings and the words questions use. The game
// never reads this file.
import type { AnimalClass, Continent, Diet } from './traits';

export const ENCOUNTER_DRAFT = {
  /** Wild animals tried per slot: the best-known EN species of the prompt first. */
  candidates: 40,
  /** Distractor animals come from this many best-known species of a class. */
  poolSize: 300,
  /** Legs a "how many legs" question can offer. */
  legChoices: [0, 2, 4, 6, 8, 10],
} as const;

export const CONTINENT_NAMES: Readonly<Record<Continent, string>> = {
  africa: 'Africa',
  asia: 'Asia',
  europe: 'Europe',
  'north-america': 'North America',
  'south-america': 'South America',
  oceania: 'Oceania',
  antarctica: 'Antarctica',
};

/** A class, one and many ("a mammal", "mammals"). */
export const CLASS_NAMES: Readonly<Record<AnimalClass, { one: string; many: string }>> = {
  mammal: { one: 'mammal', many: 'mammals' },
  bird: { one: 'bird', many: 'birds' },
  reptile: { one: 'reptile', many: 'reptiles' },
  amphibian: { one: 'amphibian', many: 'amphibians' },
  fish: { one: 'fish', many: 'fish' },
  insect: { one: 'insect', many: 'insects' },
  arachnid: { one: 'arachnid', many: 'arachnids' },
  crustacean: { one: 'crustacean', many: 'crustaceans' },
  mollusc: { one: 'mollusc', many: 'molluscs' },
};

/**
 * Each diet as a choice ("Plants") and what an eater is called, with the food
 * families it belongs to: a distractor never shares a family with the
 * animal's own diets, so no wrong choice is partly right (an omnivore has no
 * clean distractors and gets no diet question).
 */
export const DIET_WORDS: Readonly<
  Record<Diet, { food: string; eater: string; families: readonly string[] }>
> = {
  carnivore: { food: 'Meat', eater: 'carnivore', families: ['animal'] },
  herbivore: { food: 'Plants', eater: 'herbivore', families: ['plant'] },
  omnivore: { food: 'Plants and animals', eater: 'omnivore', families: ['animal', 'plant'] },
  insectivore: { food: 'Insects', eater: 'insectivore', families: ['animal'] },
  piscivore: { food: 'Fish', eater: 'piscivore', families: ['animal'] },
  frugivore: { food: 'Fruit', eater: 'fruit eater', families: ['plant'] },
  nectarivore: { food: 'Nectar', eater: 'nectar feeder', families: ['plant'] },
  'filter-feeder': { food: 'Plankton', eater: 'filter feeder', families: ['plankton'] },
  scavenger: { food: 'Carrion', eater: 'scavenger', families: ['animal'] },
};
