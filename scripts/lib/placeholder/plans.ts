// Body plans, a registry: each draws one frame of a kind of body from its
// spec. A new kind of body is a new entry (and a spec type in PlanSpec).
import { drawAvian, type AvianSpec } from './avian.ts';
import { drawBeast, type BeastSpec } from './beast.ts';
import { drawBear, type BearSpec } from './bear.ts';
import { drawBat, type BatSpec } from './bat.ts';
import { drawBug, type BugSpec } from './bug.ts';
import { drawCephalopod, type CephalopodSpec } from './cephalopod.ts';
import { drawFrog, type FrogSpec } from './frog.ts';
import { drawInsect, type InsectSpec } from './insect.ts';
import { drawCrab, type CrabSpec } from './crab.ts';
import { drawJelly, type JellySpec } from './jelly.ts';
import { drawRay, type RaySpec } from './ray.ts';
import { drawButterfly, type ButterflySpec } from './butterfly.ts';
import { drawCritter, type CritterSpec } from './critter.ts';
import { drawElephant, type ElephantSpec } from './elephant.ts';
import { drawKangaroo, type KangarooSpec } from './kangaroo.ts';
import { drawKoala, type KoalaSpec } from './koala.ts';
import { drawLizard, type LizardSpec } from './lizard.ts';
import { drawFinfish, type FinfishSpec } from './finfish.ts';
import { drawFish, type FishSpec } from './fish.ts';
import type { Grid, Pose } from './grid.ts';
import { drawParrot, type ParrotSpec } from './parrot.ts';
import { drawPenguin, type PenguinSpec } from './penguin.ts';
import { drawPrimate, type PrimateSpec } from './primate.ts';
import { drawQuadruped, type QuadrupedSpec } from './quadruped.ts';
import { drawRabbit, type RabbitSpec } from './rabbit.ts';
import { drawShark, type SharkSpec } from './shark.ts';
import { drawSnake, type SnakeSpec } from './snake.ts';
import { drawTurtle, type TurtleSpec } from './turtle.ts';
import { drawBlob, type BlobSpec } from './soft.ts';
import { drawWhale, type WhaleSpec } from './whale.ts';

export type PlanSpec =
  | QuadrupedSpec
  | BearSpec
  | BeastSpec
  | PrimateSpec
  | ParrotSpec
  | AvianSpec
  | ElephantSpec
  | RabbitSpec
  | CritterSpec
  | KangarooSpec
  | KoalaSpec
  | PenguinSpec
  | BugSpec
  | FishSpec
  | FinfishSpec
  | LizardSpec
  | SnakeSpec
  | TurtleSpec
  | ButterflySpec
  | BatSpec
  | RaySpec
  | JellySpec
  | CrabSpec
  | CephalopodSpec
  | FrogSpec
  | InsectSpec
  | SharkSpec
  | WhaleSpec
  | BlobSpec;
type PlanName = PlanSpec['plan'];
type Drawer<P extends PlanName> = (
  g: Grid,
  pose: Pose,
  spec: Extract<PlanSpec, { plan: P }>,
) => void;

const PLANS: { readonly [P in PlanName]: Drawer<P> } = {
  quadruped: drawQuadruped,
  bear: drawBear,
  beast: drawBeast,
  elephant: drawElephant,
  rabbit: drawRabbit,
  critter: drawCritter,
  kangaroo: drawKangaroo,
  koala: drawKoala,
  primate: drawPrimate,
  parrot: drawParrot,
  avian: drawAvian,
  penguin: drawPenguin,
  bug: drawBug,
  fish: drawFish,
  finfish: drawFinfish,
  lizard: drawLizard,
  snake: drawSnake,
  turtle: drawTurtle,
  butterfly: drawButterfly,
  bat: drawBat,
  ray: drawRay,
  jelly: drawJelly,
  crab: drawCrab,
  cephalopod: drawCephalopod,
  frog: drawFrog,
  insect: drawInsect,
  shark: drawShark,
  whale: drawWhale,
  blob: drawBlob,
};

/**
 * Plans that colour every pixel themselves (a penguin's white front is its
 * highlight slot, a bear's muzzle, a shark's or whale's belly too), so the lit-top, shadowed-underside pass would spoil them.
 */
const SELF_SHADED: ReadonlySet<PlanName> = new Set([
  'penguin',
  'bear',
  'beast',
  'elephant',
  'rabbit',
  'critter',
  'kangaroo',
  'koala',
  'primate',
  'parrot',
  'avian',
  'shark',
  'whale',
  'finfish',
  'lizard',
  'snake',
  'turtle',
  'butterfly',
  'bat',
  'ray',
  'jelly',
  'crab',
  'cephalopod',
  'frog',
  'insect',
]);

export const shadesItself = (spec: PlanSpec): boolean => SELF_SHADED.has(spec.plan);

/** The cast is safe: PLANS maps each plan name to the drawer for that spec. */
export function drawPlan(g: Grid, pose: Pose, spec: PlanSpec): void {
  (PLANS[spec.plan] as Drawer<PlanName>)(g, pose, spec);
}
