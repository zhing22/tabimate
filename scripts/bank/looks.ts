// The prompt bank: habitat, colour, pattern and blue source. The database has
// little of these yet (colours are drafted batch by batch), so most are specific.
import { and, entry, eq, inc, type BankEntry } from './rules.ts';

const HABITATS: readonly [id: string, place: string, water?: boolean][] = [
  ['forest', 'a forest'],
  ['rainforest', 'a rainforest'],
  ['grassland', 'grassland'],
  ['desert', 'the desert'],
  ['mountain', 'the mountains'],
  ['polar', 'the polar regions'],
  ['tundra', 'the tundra'],
  ['wetland', 'wetlands', true],
  ['freshwater', 'rivers and lakes', true],
  ['ocean', 'the ocean', true],
  ['coast', 'coastal waters', true],
  ['reef', 'a coral reef', true],
  ['deep-sea', 'the deep sea', true],
  ['cave', 'caves'],
  ['urban', 'towns and cities'],
  ['farmland', 'farmland'],
];

const COLOURS = [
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
];
const PAIRS: readonly [string, string][] = [
  ['red', 'black'],
  ['black', 'yellow'],
  ['blue', 'yellow'],
  ['orange', 'black'],
];
const PATTERNS: readonly [id: string, text: string][] = [
  ['spots', 'with spots'],
  ['bands', 'with bands'],
  ['mask', 'with a face mask'],
  ['mottled', 'with mottled markings'],
];

export const HABITAT_BANK: readonly BankEntry[] = HABITATS.map(([h, place, water]) =>
  entry(`habitat-${h}`, `Name an animal that lives in ${place}`, inc('habitat', h), {
    water: water ?? false,
  }),
);

export const COLOUR_BANK: readonly BankEntry[] = [
  ...COLOURS.map((c) =>
    entry(`mostly-${c}`, `Name an animal that is mostly ${c}`, inc('colours', c)),
  ),
  ...PAIRS.map(([a, b]) =>
    entry(
      `${a}-and-${b}`,
      `Name an animal that is ${a} and ${b}`,
      and(inc('colours', a), inc('colours', b)),
    ),
  ),
];

export const PATTERN_BANK: readonly BankEntry[] = PATTERNS.map(([p, text]) =>
  entry(`pattern-${p}`, `Name an animal ${text}`, inc('pattern', p)),
);

export const BLUE_BANK: readonly BankEntry[] = [
  entry(
    'structural-blue',
    'Name an animal whose blue comes from the structure of its feathers or scales, not a pigment',
    eq('blueSource', 'structural'),
    { difficulty: 'hard' },
  ),
  entry('pigment-blue', 'Name an animal with a true blue pigment', eq('blueSource', 'pigment'), {
    difficulty: 'hard',
  }),
];
