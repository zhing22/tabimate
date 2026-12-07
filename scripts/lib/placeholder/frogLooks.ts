// Frog and toad looks (frog.ts), one per archetype: the body, eye and marks
// (art/README.md: cute, every species its own); a species' colours are in
// palettes.json. `frog` is the American bullfrog (and the frog group's).
import type { Grid, Key } from './grid.ts';
import { ellipse, get, line, set } from './grid.ts';

export interface FrogFrame {
  readonly phase: number;
  readonly cx: number;
  readonly cy: number;
  readonly rx: number;
  readonly ry: number;
  readonly ground: number;
}

export type FrogMark = (g: Grid, f: FrogFrame) => void;

export interface FrogLook {
  readonly body: readonly [rx: number, ry: number];
  readonly eye?: 'cute' | 'tiny';
  /** A ring round the eye (a red-eyed tree frog's red). */
  readonly eyeRing?: Key;
  readonly legKey?: Key;
  readonly toes?: Key;
  readonly blush?: boolean;
  readonly marks?: readonly FrogMark[];
}

/** Recolour the skin in a pattern. */
const skin =
  (fn: (x: number, y: number, f: FrogFrame) => Key | null): FrogMark =>
  (g, f) => {
    for (let y = Math.round(f.cy - f.ry - 1); y <= f.cy + f.ry; y++)
      for (let x = Math.round(f.cx - f.rx - 1); x <= f.cx + f.rx * 1.2; x++) {
        if (get(g, x, y) !== 'b') continue;
        const k = fn(x, y, f);
        if (k) set(g, x, y, k);
      }
  };

/** The round eardrum behind the eye. */
const eardrum: FrogMark = (g, { cx, cy }) => ellipse(g, cx, cy - 0.5, 1, 1, 's');
/** Warts all over. */
const warts = skin((x, y) => ((x * 3 + y * 2) % 5 === 0 ? 's' : null));

export const FROG_LOOKS = {
  frog: { body: [5.5, 3.5], marks: [eardrum] },
  'strawberry-poison-dart-frog': {
    body: [4, 2.5],
    legKey: 's',
    marks: [skin((x, y) => ((x + y * 3) % 7 === 0 ? 'o' : null))],
  },
  // Green, red eyes, blue flanks barred with yellow, orange toes.
  'red-eyed-tree-frog': {
    body: [4.5, 3],
    eyeRing: 'a',
    toes: 'a',
    blush: false,
    marks: [skin((x, y, f) => (y === Math.round(f.cy + 1) ? (x % 3 === 0 ? 'h' : 's') : null))],
  },
  // Brown, spotted, a dark mask through the eye.
  'common-frog': {
    body: [5, 3],
    marks: [
      skin((x, y) => ((x * 2 + y * 3) % 7 === 0 ? 's' : null)),
      (g, { cx, cy, ry }) =>
        line(g, cx - 1, Math.round(cy - ry * 0.3), cx + 2, Math.round(cy - ry * 0.3), 'o'),
    ],
  },
  // Flat, smooth, small eyes on top, black claws.
  'african-clawed-frog': { body: [5.5, 2.5], eye: 'tiny', toes: 'o' },
  'goliath-frog': {
    body: [5.5, 4],
    marks: [eardrum, skin((x, y) => ((x + y) % 6 === 0 ? 's' : null))],
  },
  // Warty, a big swollen gland behind the eye.
  'cane-toad': {
    body: [5.5, 3.5],
    marks: [warts, (g, { cx, cy, ry }) => ellipse(g, cx - 1, cy - ry + 0.5, 1.5, 1, 's')],
  },
  'common-toad': { body: [5, 3.5], marks: [warts] },
} as const satisfies Record<string, FrogLook>;

export type FrogLookName = keyof typeof FROG_LOOKS;
