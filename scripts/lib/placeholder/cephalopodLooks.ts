// Octopus, squid and nautilus looks (cephalopod.ts), one per archetype: the
// kind of body, its size, where the eye sits and marks (art/README.md:
// cute, every species its own); a species' colours are in palettes.json.
// `octopus` is the common octopus (and the octopus group's, and the
// database's cuttlefish).
import type { Grid } from './grid.ts';
import { ellipse, get, set } from './grid.ts';

export interface CephalopodFrame {
  readonly phase: number;
  readonly cx: number;
  readonly cy: number;
}

export type CephalopodMark = (g: Grid, f: CephalopodFrame) => void;

export interface CephalopodLook {
  readonly kind: 'octopus' | 'squid' | 'nautilus';
  /** The mantle's (or shell's) radii, and its centre's height. */
  readonly mantle: readonly [rx: number, ry: number];
  readonly y: number;
  /** The eye's place from the centre. */
  readonly eye: readonly [dx: number, dy: number];
  readonly blush?: boolean;
  readonly marks?: readonly CephalopodMark[];
}

/** Recolour drawn pixels of the body in a pattern. */
const pattern =
  (fn: (x: number, y: number) => 'h' | 's' | 'a' | 'o' | null): CephalopodMark =>
  (g) => {
    for (let y = 1; y < 23; y++)
      for (let x = 1; x < 23; x++) {
        if (get(g, x, y) !== 'b') continue;
        const k = fn(x, y);
        if (k) set(g, x, y, k);
      }
  };

const OCTOPUS = { kind: 'octopus', mantle: [4.5, 4], y: 8, eye: [1, 2] } as const;

export const CEPHALOPOD_LOOKS = {
  octopus: { ...OCTOPUS, marks: [pattern((x, y) => ((x * 3 + y * 2) % 7 === 0 ? 's' : null))] },
  // Big and red, wrinkled.
  'giant-pacific-octopus': {
    ...OCTOPUS,
    mantle: [5, 4.5],
    marks: [pattern((x, y) => ((x + y * 2) % 5 === 0 && y < 9 ? 's' : null))],
  },
  // Yellow, ringed in blue.
  'greater-blue-ringed-octopus': {
    ...OCTOPUS,
    blush: false,
    marks: [
      (g, { cx, cy }) => {
        for (const [dx, dy] of [
          [-4, -3],
          [-1, -4],
          [-4, 0],
          [-3, 6],
          [3, 7],
          [0, 9],
        ] as const) {
          ellipse(g, cx + dx, cy + dy, 1, 1, 'o');
          set(g, cx + dx, cy + dy, 'a');
        }
      },
    ],
  },
  // Banded brown and white, arms and all.
  'mimic-octopus': { ...OCTOPUS, marks: [pattern((_x, y) => (y % 3 === 0 ? 's' : null))] },
  'giant-squid': { kind: 'squid', mantle: [3, 6], y: 8, eye: [0, 4] },
  'chambered-nautilus': { kind: 'nautilus', mantle: [5, 5], y: 14, eye: [3, 0] },
} as const satisfies Record<string, CephalopodLook>;

export type CephalopodLookName = keyof typeof CEPHALOPOD_LOOKS;
