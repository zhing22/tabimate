// Turtle looks (turtle.ts), one per archetype: sea turtle or tortoise, the
// shell's size and pattern, the head (art/README.md: cute, every species its
// own); a species' colours are in palettes.json. `turtle` is the plain pond
// turtle every other turtle in the database uses, `tortoise` the plain
// tortoise.
import type { Grid, Key } from './grid.ts';
import { line, rect, set } from './grid.ts';

/** Where a frame's parts go: the shell's centre and radii, the head. */
export interface TurtleFrame {
  readonly ground: number;
  readonly phase: number;
  readonly s: number;
  readonly sx: number;
  readonly sy: number;
  readonly rx: number;
  readonly ry: number;
  readonly hx: number;
  readonly hy: number;
  readonly r: number;
}

export type TurtleMark = (g: Grid, f: TurtleFrame) => void;
/** The key for a shell pixel at (dx, dy) from the shell's centre; null leaves the base. */
export type ShellPattern = (dx: number, dy: number, f: TurtleFrame) => Key | null;

export interface TurtleLook {
  readonly kind: 'sea' | 'land';
  readonly shell: readonly [rx: number, ry: number];
  readonly head: number;
  /** How far the neck stretches out (tortoises). */
  readonly neck?: number;
  readonly pattern: ShellPattern;
  /** Marks on the head before the eye. */
  readonly face?: readonly TurtleMark[];
  /** Marks over everything. */
  readonly marks?: readonly TurtleMark[];
}

/** Scutes: a seam along the middle and seams across it, staggered. */
const scutes: ShellPattern = (dx, dy) =>
  dy === 0 || (dx + (dy < 0 ? 0 : 2)) % 4 === 0 ? 's' : null;

/** A tortoise's raised scutes: each a block ringed by seams, a pale centre. */
const domes =
  (centre: Key): ShellPattern =>
  (dx, dy) => {
    const [cx, cy] = [(dx + 20) % 4, (dy + 20) % 3];
    if (cx === 0 || cy === 0) return 's';
    return cx === 2 && cy === 1 ? centre : null;
  };

export const TURTLE_LOOKS = {
  turtle: { kind: 'land', shell: [5.5, 3], head: 2.5, neck: 0, pattern: scutes },
  'green-sea-turtle': { kind: 'sea', shell: [6, 3], head: 2.5, pattern: scutes },
  // Tortoiseshell: amber with dark streaks; a hooked beak.
  'hawksbill-turtle': {
    kind: 'sea',
    shell: [6, 3],
    head: 2.5,
    pattern: (dx, dy) => (dy === 0 ? 's' : (dx * 2 + dy * 3 + 40) % 5 === 0 ? 's' : null),
    face: [(g, { hx, hy, r }) => set(g, Math.round(hx + r), Math.round(hy + 1), 'h')],
  },
  // No scutes: leathery and dark with ridges along it and white flecks.
  'leatherback-turtle': {
    kind: 'sea',
    shell: [6.5, 3],
    head: 2.5,
    pattern: (dx, dy) => (dy === -1 || dy === 1 ? 's' : (dx + dy * 2 + 40) % 6 === 0 ? 'h' : null),
  },
  'loggerhead-sea-turtle': { kind: 'sea', shell: [6, 3], head: 3, pattern: scutes },
  'olive-ridley-sea-turtle': {
    kind: 'sea',
    shell: [5.5, 3],
    head: 2.5,
    pattern: (dx, dy) => (dy === 0 || (dx + 20) % 3 === 0 ? 's' : null),
  },
  'kemps-ridley-sea-turtle': { kind: 'sea', shell: [5, 3], head: 2.5, pattern: scutes },
  tortoise: { kind: 'land', shell: [6, 5], head: 2.5, neck: 1, pattern: domes('h') },
  'galapagos-tortoise': {
    kind: 'land',
    shell: [6, 5],
    head: 2.5,
    neck: 2,
    pattern: domes('b'),
  },
  // A very high dome.
  'aldabra-giant-tortoise': {
    kind: 'land',
    shell: [5.5, 6],
    head: 2.5,
    neck: 1,
    pattern: domes('b'),
  },
  // Sandy, each scute with rings of growth; spurs on its thighs.
  'african-spurred-tortoise': {
    kind: 'land',
    shell: [6, 4.5],
    head: 2.5,
    neck: 1,
    pattern: domes('s'),
    marks: [
      (g, { sx, rx, sy, ry }) =>
        set(g, Math.round(sx - rx + 1), Math.round(sy + ry * 0.5 + 1), 'h'),
    ],
  },
  // Yellow scutes, each with a black blotch.
  'hermanns-tortoise': {
    kind: 'land',
    shell: [5, 4],
    head: 2.5,
    neck: 1,
    pattern: domes('o'),
  },
  // Flatter, brown, with broad shovel feet for digging.
  'gopher-tortoise': {
    kind: 'land',
    shell: [6, 3.5],
    head: 2.5,
    neck: 1,
    pattern: domes('s'),
    marks: [
      (g, { sx, rx, ground }) => {
        const x = Math.round(sx + rx - 3);
        rect(g, x - 1, ground, x + 2, ground, 'h'); // the shovel foot
        line(g, x + 2, ground - 1, x + 2, ground - 1, 'h');
      },
    ],
  },
} as const satisfies Record<string, TurtleLook>;

export type TurtleLookName = keyof typeof TURTLE_LOOKS;
