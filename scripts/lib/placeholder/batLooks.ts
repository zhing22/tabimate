// Bat looks (bat.ts), one per archetype: the head, ears, snout, wing span
// and marks (art/README.md: cute, every species its own); a species'
// colours are in palettes.json. `bat` is the plain bat (and the bat group's).
import type { Grid } from './grid.ts';
import { ellipse, rect, set } from './grid.ts';

export interface BatFrame {
  readonly phase: number;
  readonly bx: number;
  readonly by: number;
  readonly hx: number;
  readonly hy: number;
  readonly r: number;
}

export type BatMark = (g: Grid, f: BatFrame) => void;

export interface BatLook {
  readonly head: number;
  /** How far the snout reaches past the head. */
  readonly snout: number;
  readonly span: number;
  readonly ears: BatMark;
  /** Marks on the body (before the head), and on the face (before the eye). */
  readonly marks?: readonly BatMark[];
  readonly face?: readonly BatMark[];
}

/** Ears at the back of the crown: `h` tall, pink inside when `pink`. */
const ears =
  (h: number, w: number, pink: boolean): BatMark =>
  (g, { hx, hy, r }) => {
    const y = Math.round(hy - r + 1);
    rect(g, hx + 1, y - h + 1, hx + w, y, 's'); // the far ear
    rect(g, hx - 2, y - h, hx - 2 + w - 1, y, 'b');
    if (pink) rect(g, hx - 2 + w - 1, y - h + 1, hx - 2 + w - 1, y, 'a');
  };

/** A flying fox's mantle: a pale collar round the neck and shoulders. */
const mantle: BatMark = (g, { bx, by }) => ellipse(g, bx + 1.5, by - 0.5, 2, 1.5, 'h');

export const BAT_LOOKS = {
  bat: { head: 3, snout: 0.5, span: 11, ears: ears(3, 2, true) },
  'grey-headed-flying-fox': {
    head: 3,
    snout: 2,
    span: 11,
    ears: ears(2, 2, false),
    marks: [mantle],
  },
  'indian-flying-fox': { head: 3, snout: 2, span: 11, ears: ears(2, 2, false), marks: [mantle] },
  'large-flying-fox': { head: 3, snout: 2, span: 11, ears: ears(2, 2, false), marks: [mantle] },
  'common-vampire-bat': {
    head: 3,
    snout: 0.5,
    span: 11,
    ears: ears(2, 2, true),
    face: [
      (g, { hx, hy, r }) => {
        set(g, Math.round(hx + r), Math.round(hy - 1), 'a'); // the leaf nose
        set(g, Math.round(hx + r - 1), Math.round(hy + 2), 'h'); // two little fangs
        set(g, Math.round(hx + r - 2), Math.round(hy + 2), 'h');
      },
    ],
  },
  'little-brown-bat': { head: 2.5, snout: 1, span: 10, ears: ears(4, 2, true) },
  'mexican-free-tailed-bat': {
    head: 2.5,
    snout: 1,
    span: 11,
    ears: ears(3, 3, true),
    // Its tail, free of the wings, sticking out behind.
    marks: [(g, { bx, by }) => rect(g, bx - 5, by + 1, bx - 3, by + 1, 'b')],
  },
} as const satisfies Record<string, BatLook>;

export type BatLookName = keyof typeof BAT_LOOKS;
