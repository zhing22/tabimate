// The prompt bank: continents, alone and by class.
import { and, cls, entry, inc, type BankEntry } from './rules.ts';

const CONTINENTS: readonly [id: string, name: string][] = [
  ['africa', 'Africa'],
  ['asia', 'Asia'],
  ['europe', 'Europe'],
  ['north-america', 'North America'],
  ['south-america', 'South America'],
  ['oceania', 'Australia or Oceania'],
];
const CLASSES: readonly [id: string, what: string, water: boolean][] = [
  ['mammal', 'a mammal', false],
  ['bird', 'a bird', false],
  ['reptile', 'a reptile', false],
  ['amphibian', 'an amphibian', false],
  ['insect', 'an insect', false],
  ['fish', 'a fish', true],
];

export const PLACE_BANK: readonly BankEntry[] = [
  entry(
    'lives-in-antarctica',
    'Name an animal that lives in Antarctica',
    inc('continent', 'antarctica'),
  ),
  ...CLASSES.flatMap(([c, what, water]) =>
    CONTINENTS.map(([id, place]) =>
      entry(
        `${c}-in-${id}`,
        `Name ${what} that lives in ${place}`,
        and(cls(c), inc('continent', id)),
        {
          water,
        },
      ),
    ),
  ),
];
