// Snake looks (snake.ts), one per archetype: thickness, how high the head is
// held, the pattern along the body and marks (art/README.md: cute, every
// species its own); a species' colours are in palettes.json.
import type { Grid, Key } from './grid.ts';
import { SNAKE_SPECIES } from './snakeSpecies.ts';

/** Where a frame's parts go: the head's centre and radius, the snout's x, the neck's x. */
export interface SnakeFrame {
  readonly ground: number;
  readonly phase: number;
  /** The body's thickness. */
  readonly t: number;
  readonly hx: number;
  readonly hy: number;
  readonly r: number;
  readonly tip: number;
  readonly neck: number;
}

export type SnakeMark = (g: Grid, f: SnakeFrame) => void;

export interface SnakeLook {
  readonly thick: number;
  /** How far the head is held over the body. */
  readonly rise: number;
  readonly head: number;
  /** How high the body's waves lift off the ground. */
  readonly wave: number;
  /** The key at u px along the body from the tail and v rows down (of t); null for the plain scales. */
  readonly pattern?: (u: number, v: number, t: number) => Key | null;
  readonly blush?: boolean;
  /** Marks behind the head (a hood, a rattle), and on the face before the eye. */
  readonly marks?: readonly SnakeMark[];
  readonly face?: readonly SnakeMark[];
}

export const SNAKE_LOOKS = SNAKE_SPECIES satisfies Record<string, SnakeLook>;

export type SnakeLookName = keyof typeof SNAKE_LOOKS;
