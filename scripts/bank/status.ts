// The prompt bank: conservation status and behaviour.
import { and, cls, entry, eq, or, under, type BankEntry } from './rules.ts';

const iucn = (code: string) => eq('iucn', code);
const THREATENED = or(iucn('VU'), iucn('EN'), iucn('CR'));

export const CONSERVATION_BANK: readonly BankEntry[] = [
  entry('critically-endangered', 'Name a critically endangered animal', iucn('CR')),
  entry('vulnerable', 'Name an animal listed as Vulnerable', iucn('VU')),
  entry('near-threatened', 'Name a Near Threatened animal', iucn('NT')),
  entry(
    'threatened',
    'Name a threatened animal (Vulnerable, Endangered or Critically Endangered)',
    THREATENED,
  ),
  entry('extinct-in-the-wild', 'Name an animal that is extinct in the wild', iucn('EW'), {
    difficulty: 'hard',
  }),
  entry('extinct-bird', 'Name an extinct bird', and(cls('bird'), eq('extinct', true))),
  entry('extinct-mammal', 'Name an extinct mammal', and(cls('mammal'), eq('extinct', true))),
  entry('extinct-reptile', 'Name an extinct reptile', and(cls('reptile'), eq('extinct', true))),
  entry('endangered-bird', 'Name an endangered bird', and(cls('bird'), or(iucn('EN'), iucn('CR')))),
  entry(
    'endangered-mammal',
    'Name an endangered mammal',
    and(cls('mammal'), or(iucn('EN'), iucn('CR'))),
  ),
  entry(
    'endangered-amphibian',
    'Name an endangered amphibian',
    and(cls('amphibian'), or(iucn('EN'), iucn('CR'))),
  ),
  entry(
    'endangered-reptile',
    'Name an endangered reptile',
    and(cls('reptile'), or(iucn('EN'), iucn('CR'))),
  ),
  entry('threatened-fish', 'Name a threatened fish', and(cls('fish'), THREATENED), { water: true }),
  entry('threatened-shark', 'Name a threatened shark', and(under('shark'), THREATENED), {
    water: true,
  }),
  entry(
    'critically-endangered-bird',
    'Name a critically endangered bird',
    and(cls('bird'), iucn('CR')),
  ),
  entry(
    'critically-endangered-mammal',
    'Name a critically endangered mammal',
    and(cls('mammal'), iucn('CR')),
  ),
];

export const BEHAVIOUR_BANK: readonly BankEntry[] = [
  entry(
    'nocturnal-bird',
    'Name a bird that is active at night',
    and(cls('bird'), eq('nocturnal', true)),
  ),
  entry(
    'nocturnal-mammal',
    'Name a mammal that is active at night',
    and(cls('mammal'), eq('nocturnal', true)),
  ),
  entry(
    'active-by-day',
    'Name a mammal that is active by day',
    and(cls('mammal'), eq('nocturnal', false)),
  ),
  entry('venomous-snake', 'Name a venomous snake', and(under('snake'), eq('venomous', true))),
  entry('venomous-spider', 'Name a venomous spider', and(under('spider'), eq('venomous', true))),
  entry('venomous-fish', 'Name a venomous fish', and(cls('fish'), eq('venomous', true)), {
    water: true,
  }),
  entry(
    'venomous-sea-animal',
    'Name a venomous animal of the sea',
    and(eq('venomous', true), eq('gills', true)),
    {
      water: true,
    },
  ),
  entry('flying-insect', 'Name an insect that can fly', and(cls('insect'), eq('flies', true))),
  entry('flying-reptile', 'Name a reptile that could fly', and(cls('reptile'), eq('flies', true)), {
    difficulty: 'hard',
  }),
];
