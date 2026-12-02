// The prompt bank by category (v3 Step 8): what npm run prompts:bank writes into
// db/prompts/. A registry: a new category is one more entry.
import { BODY_BANK, DIET_BANK } from './bodyDiet.ts';
import { CLASS_BANK } from './classes.ts';
import { BLUE_BANK, COLOUR_BANK, HABITAT_BANK, PATTERN_BANK } from './looks.ts';
import { NAME_BANK } from './names.ts';
import { PLACE_BANK } from './places.ts';
import type { BankEntry } from './rules.ts';
import { BEHAVIOUR_BANK, CONSERVATION_BANK } from './status.ts';
import { CONTRADICTION_BANK, CULTURE_BANK } from './stories.ts';

export const BANK: readonly {
  readonly category: string;
  readonly entries: readonly BankEntry[];
}[] = [
  { category: 'class', entries: CLASS_BANK },
  { category: 'name', entries: NAME_BANK },
  { category: 'place', entries: PLACE_BANK },
  { category: 'body', entries: BODY_BANK },
  { category: 'diet', entries: DIET_BANK },
  { category: 'habitat', entries: HABITAT_BANK },
  { category: 'colour', entries: COLOUR_BANK },
  { category: 'pattern', entries: PATTERN_BANK },
  { category: 'blue', entries: BLUE_BANK },
  { category: 'conservation', entries: CONSERVATION_BANK },
  { category: 'behaviour', entries: BEHAVIOUR_BANK },
  { category: 'contradiction', entries: CONTRADICTION_BANK },
  { category: 'culture', entries: CULTURE_BANK },
];
