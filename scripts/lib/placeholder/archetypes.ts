// What each archetype's placeholder looks like: a body plan and its features.
// Every archetype in animals.json needs an entry (a test checks); a family
// borrows a shared look and changes what sets it apart.
import type { PlanSpec } from './plans.ts';
import { BEAST_LOOKS } from './beastLooks.ts';
import { FINFISH_LOOKS } from './finfishLooks.ts';
import { LIZARD_LOOKS } from './lizardLooks.ts';
import { SNAKE_LOOKS } from './snakeLooks.ts';
import { TURTLE_LOOKS } from './turtleLooks.ts';
import { BUTTERFLY_LOOKS } from './butterflyLooks.ts';
import { BAT_LOOKS } from './batLooks.ts';
import { CRAB_LOOKS } from './crabLooks.ts';
import { JELLY_LOOKS } from './jellyLooks.ts';
import { RAY_LOOKS } from './rayLooks.ts';
import { CRITTER_LOOKS, type CritterLookName } from './critterLooks.ts';
import { AVIAN_LOOKS } from './avianLooks.ts';
import { PARROT_LOOKS } from './parrotLooks.ts';
import { PRIMATE_LOOKS } from './primateLooks.ts';

const GENERIC = { plan: 'quadruped', ears: 'round' } as const;
const critter = (look: CritterLookName) => ({ plan: 'critter', look }) as const;
/** Critter looks drawn under another archetype name (kept for the days that use it). */
/** An archetype per look of a plan: its name is the look's. */
const looks = (plan: string, all: object): Record<string, PlanSpec> =>
  Object.fromEntries(Object.keys(all).map((look) => [look, { plan, look } as PlanSpec]));
const RENAMED_CRITTERS: ReadonlySet<CritterLookName> = new Set(['mouse', 'weasel']);

export const ARCHETYPES: Readonly<Record<string, PlanSpec>> = {
  // Primates: a look per archetype (primateLooks.ts).
  ...looks('primate', PRIMATE_LOOKS),
  // Birds: a look per archetype (avianLooks.ts).
  ...looks('avian', AVIAN_LOOKS),
  // Parrots: a look per archetype (parrotLooks.ts).
  ...looks('parrot', PARROT_LOOKS),
  // Elephants, rabbits and hares by look (elephant.ts, rabbit.ts).
  elephant: { plan: 'elephant', look: 'african' },
  'forest-elephant': { plan: 'elephant', look: 'forest' },
  'asian-elephant': { plan: 'elephant', look: 'asian' },
  mammoth: { plan: 'elephant', look: 'woolly' },
  rabbit: { plan: 'rabbit', look: 'rabbit' },
  'pygmy-rabbit': { plan: 'rabbit', look: 'pygmy' },
  'snowshoe-hare': { plan: 'rabbit', look: 'snowshoe' },
  // Bears by look (bear.ts); each species' colours are in palettes.json.
  bear: { plan: 'bear', look: 'plain' },
  panda: { plan: 'bear', look: 'panda' },
  'chest-mark-bear': { plan: 'bear', look: 'chest' },
  'spectacled-bear': { plan: 'bear', look: 'spectacled' },
  // Small mammals by look (critter.ts, critterLooks.ts); each species' colours
  // are in palettes.json. small-mammal (rodents and shrews in the database)
  // is the mouse; small-carnivore (mustelids) the weasel.
  ...Object.fromEntries(
    (Object.keys(CRITTER_LOOKS) as CritterLookName[])
      .filter((look) => !RENAMED_CRITTERS.has(look))
      .map((look) => [look, critter(look)]),
  ),
  'small-mammal': critter('mouse'),
  'small-carnivore': critter('weasel'),
  // Lizards and snakes: a look per archetype (lizard.ts, snake.ts); lizard
  // and snake are the plain looks the database's others use.
  ...looks('lizard', LIZARD_LOOKS),
  ...looks('snake', SNAKE_LOOKS),
  // Turtles, tortoises and butterflies: a look per archetype (turtle.ts,
  // butterfly.ts); turtle, tortoise and butterfly are the plain looks.
  ...looks('turtle', TURTLE_LOOKS),
  ...looks('butterfly', BUTTERFLY_LOOKS),
  // Bats, rays, jellyfish and crabs: a look per archetype (bat.ts, ray.ts,
  // jelly.ts, crab.ts); bat, ray, jellyfish and crab are the plain looks.
  ...looks('bat', BAT_LOOKS),
  ...looks('ray', RAY_LOOKS),
  ...looks('jelly', JELLY_LOOKS),
  ...looks('crab', CRAB_LOOKS),
  // Fish: a look per archetype (finfish.ts, finfishLooks.ts); fish is the
  // plain look every other fish uses.
  ...looks('finfish', FINFISH_LOOKS),
  // Bigger mammals: a look per archetype (beast.ts, beastLooks.ts); each
  // species' colours are in palettes.json. mammal is the plain look every
  // other mammal uses.
  ...looks('beast', BEAST_LOOKS),
  // Kangaroos by look (kangaroo.ts): marsupial is the red kangaroo's, so the
  // days compiled before each species had its own still draw a kangaroo.
  marsupial: { plan: 'kangaroo', look: 'red' },
  'grey-kangaroo': { plan: 'kangaroo', look: 'eastern' },
  'western-grey-kangaroo': { plan: 'kangaroo', look: 'western' },
  koala: { plan: 'koala' },
  // Whales and sharks by look (whale.ts, shark.ts); colours in palettes.json.
  rorqual: { plan: 'whale', look: 'rorqual' },
  'humpback-whale': { plan: 'whale', look: 'humpback' },
  'right-whale': { plan: 'whale', look: 'right' },
  orca: { plan: 'whale', look: 'orca' },
  'sperm-whale': { plan: 'whale', look: 'sperm' },
  beluga: { plan: 'whale', look: 'beluga' },
  narwhal: { plan: 'whale', look: 'narwhal' },
  shark: { plan: 'shark', look: 'classic' },
  'tiger-shark': { plan: 'shark', look: 'striped' },
  hammerhead: { plan: 'shark', look: 'hammerhead' },
  'filter-shark': { plan: 'shark', look: 'filter' },
  octopus: { plan: 'blob', kind: 'octopus' },
  sirenian: { plan: 'fish', body: [15, 7], tail: 'flukes', dorsal: 'none', flippers: true },
  seal: { plan: 'fish', body: [14, 6], tail: 'flukes', dorsal: 'none', snout: 1, flippers: true },
  // Penguins by look (penguin.ts); each species' colours are in palettes.json.
  penguin: { plan: 'penguin', look: 'banded' },
  'great-penguin': { plan: 'penguin', look: 'great' },
  'crested-penguin': { plan: 'penguin', look: 'crested' },
  'brush-penguin': { plan: 'penguin', look: 'brush' },
  frog: { plan: 'quadruped', body: [9, 5], leg: 2, head: 3, ears: 'none', tail: 'none', hop: true },
  bee: { plan: 'bug', body: [7, 4], wings: 'buzz', antennae: true, stripes: true },
  beetle: { plan: 'bug', body: [8, 4], shell: true, antennae: true },
  ant: { plan: 'bug', body: [9, 3], antennae: true },
  spider: { plan: 'bug', body: [8, 4], legs: 8 },
  scorpion: { plan: 'bug', legs: 8, claws: true, stinger: true },
  hare: { plan: 'rabbit', look: 'hare' },
  animal: GENERIC,
  crustacean: { plan: 'bug', body: [10, 3], legs: 10, claws: true },
  insect: { plan: 'bug', antennae: true, wings: 'buzz' },
  mollusc: { plan: 'blob', kind: 'snail' },
};
