// The prompt bank: body parts and diet.
import { and, cls, entry, eq, inc, range, type BankEntry } from './rules.ts';

export const BODY_BANK: readonly BankEntry[] = [
  entry('has-tail', 'Name an animal with a tail', eq('tail', true)),
  entry('has-gills', 'Name an animal with gills', eq('gills', true), { water: true }),
  entry('has-horns', 'Name an animal with horns', eq('horns', true)),
  entry('has-feathers', 'Name an animal with feathers', eq('feathers', true)),
  entry('has-pouch', 'Name an animal with a pouch', eq('pouch', true)),
  entry('six-legs', 'Name an animal with six legs', eq('legs', 6)),
  entry('no-legs', 'Name an animal with no legs', eq('legs', 0)),
  entry('two-legs', 'Name an animal that walks on two legs', eq('legs', 2)),
  entry('more-than-eight-legs', 'Name an animal with more than eight legs', range('legs', 9)),
  entry('long-legs', 'Name an animal with long legs', eq('longLegs', true)),
  entry('no-tail', 'Name an animal with no tail', eq('tail', false)),
  entry('mammal-no-tail', 'Name a mammal with no tail', and(cls('mammal'), eq('tail', false))),
  entry('bird-long-legs', 'Name a bird with long legs', and(cls('bird'), eq('longLegs', true))),
];

const DIETS: readonly [diet: string, food: string, water?: boolean][] = [
  ['omnivore', 'both plants and meat'],
  ['nectarivore', 'nectar'],
  ['filter-feeder', 'plankton', true],
  ['scavenger', 'dead animals'],
];
const CLASS_DIETS: readonly [
  cls: string,
  what: string,
  diet: string,
  food: string,
  water?: boolean,
][] = [
  ['bird', 'a bird', 'piscivore', 'fish', true],
  ['bird', 'a bird', 'insectivore', 'insects'],
  ['bird', 'a bird', 'frugivore', 'fruit'],
  ['bird', 'a bird', 'nectarivore', 'nectar'],
  ['bird', 'a bird', 'carnivore', 'meat'],
  ['bird', 'a bird', 'herbivore', 'plants'],
  ['mammal', 'a mammal', 'insectivore', 'insects'],
  ['mammal', 'a mammal', 'carnivore', 'meat'],
  ['mammal', 'a mammal', 'herbivore', 'plants'],
  ['mammal', 'a mammal', 'frugivore', 'fruit'],
  ['mammal', 'a mammal', 'piscivore', 'fish', true],
  ['mammal', 'a mammal', 'omnivore', 'both plants and meat'],
];

export const DIET_BANK: readonly BankEntry[] = [
  ...DIETS.map(([diet, food, water]) =>
    entry(`eats-${diet}`, `Name an animal that eats ${food}`, inc('diet', diet), {
      water: water ?? false,
    }),
  ),
  ...CLASS_DIETS.map(([c, what, diet, food, water]) =>
    entry(`${c}-eats-${diet}`, `Name ${what} that eats ${food}`, and(cls(c), inc('diet', diet)), {
      water: water ?? false,
    }),
  ),
];
