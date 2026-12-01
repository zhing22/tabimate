// A small compiled day (v3 Step 6) for the data layer's tests: seven prompts,
// each with a group, two species and one CR, the art and palettes they use,
// and the catalogue group above them in `related`.
import { V3_FROM } from '@/config/days';
import { puzzleNumber } from '@/core/date';

export const BUNDLE_KEY = V3_FROM;

const answers = [
  {
    id: 'okapi',
    display: 'Okapi',
    kind: 'species',
    parent: 'giraffid',
    aliases: ['forest giraffe'],
    level: 5,
  },
  { id: 'giraffe', display: 'Giraffe', kind: 'species', parent: 'giraffid', aliases: [], level: 2 },
  { id: 'giraffid', display: 'Giraffid', kind: 'group', parent: 'hoofed', aliases: [], level: 1 },
];

const art = (archetype: string, extra: Record<string, unknown> = {}) => ({
  archetype,
  movement: 'land',
  size: 'L',
  tint: '#a06030',
  emoji: '🦒',
  ...extra,
});

export const dayBundleJson = () => ({
  date: BUNDLE_KEY,
  number: puzzleNumber(BUNDLE_KEY),
  prompts: ['a', 'b', 'c', 'd', 'e', 'f', 'g'].map((id) => ({
    id: `prompt-${id}`,
    text: `Prompt ${id}`,
    answers,
  })),
  animals: {
    okapi: art('hoofed', {
      palette: 'okapi',
      class: 'mammal',
      wiki: 'https://en.wikipedia.org/wiki/Okapi',
    }),
    giraffe: art('hoofed', { class: 'mammal' }),
    giraffid: art('hoofed', { representative: 'giraffe' }),
    hoofed: art('hoofed', { representative: 'giraffe' }),
  },
  related: { hoofed: { display: 'Hoofed mammal', kind: 'group' } },
  palettes: { okapi: ['#000000', '#111111', '#222222', '#333333', '#444444', '#555555'] },
});
