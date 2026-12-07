// Bigger mammals' ears (beast.ts), a registry by kind (beastLooks.ts): a cat's
// pink-lined triangles, a lynx's black tufts, a serval's huge ovals, a
// llama's bananas... The far ear is darker and a step forward.
import type { BeastEar, BeastFrame, BeastLook } from './beastLooks.ts';
import { ellipse, line, rect, set, type Grid, type Key } from './grid.ts';

type Ears = (g: Grid, f: BeastFrame, inside: Key) => void;

/** A triangle pointing up, `h` rows tall, its base `h` px wide, centred on cx. */
function triangle(g: Grid, cx: number, base: number, h: number, k: Key): void {
  for (let i = 0; i < h; i++) {
    const w = h - i;
    const x0 = Math.round(cx - (w - 1) / 2);
    rect(g, x0, base - i, x0 + w - 1, base - i, k);
  }
}

/** Where the ears sit: the back of the crown. */
const crown = ({ hx, hy, r }: BeastFrame) =>
  [Math.round(hx - 1), Math.round(hy - r * 0.9 + 1)] as const;

const cat: Ears = (g, f, inside) => {
  const [x, y] = crown(f);
  triangle(g, x + 3, y, 3, 's');
  triangle(g, x, y, 4, 'b');
  set(g, x, y - 1, inside);
  set(g, x, y, inside);
};

const EARS: Readonly<Record<BeastEar, Ears>> = {
  cat,
  // A lynx's or caracal's black tufts on top.
  tuft: (g, f, inside) => {
    cat(g, f, inside);
    const [x, y] = crown(f);
    line(g, x, y - 4, x - 1, y - 5, 'o');
  },
  // A serval's or wild dog's huge rounded ears, standing tall.
  huge: (g, f, inside) => {
    const [x, y] = crown(f);
    ellipse(g, x + 3, y - 2, 1, 2, 's');
    ellipse(g, x, y - 2.5, 1.5, 2.5, 'b');
    rect(g, x, y - 3, x, y - 1, inside);
  },
  // A sand cat's ears, big and set low and wide.
  wide: (g, f, inside) => {
    const [x, y] = crown(f);
    triangle(g, x + 3, y + 1, 4, 's');
    triangle(g, x - 2, y + 1, 5, 'b');
    rect(g, x - 2, y - 1, x - 2, y, inside);
  },
  round: (g, f, inside) => {
    const [x, y] = crown(f);
    ellipse(g, x + 2.5, y - 0.5, 1, 1, 's');
    ellipse(g, x, y - 1, 1.5, 1.5, 'b');
    set(g, x, y - 1, inside);
  },
  // A dog's ears, upright and pointed.
  pointy: (g, f, inside) => {
    const [x, y] = crown(f);
    triangle(g, x + 2.5, y, 3, 's');
    triangle(g, x - 0.5, y, 4, 'b');
    set(g, x - 0.5, y - 1, inside);
  },
  // A llama's banana ears: tall, curving forward at the tips.
  banana: (g, f) => {
    const [x, y] = crown(f);
    rect(g, x + 2, y - 2, x + 2, y, 's');
    rect(g, x - 1, y - 3, x, y, 'b');
    set(g, x + 1, y - 3, 'b');
  },
  // A cow's ear, sticking out sideways behind the head.
  side: (g, { hx, hy, r }, inside) => {
    const x = Math.round(hx - r);
    rect(g, x - 2, hy - 2, x, hy - 1, 'b');
    set(g, x - 1, hy - 1, inside);
  },
  // An aardvark's long ears, upright.
  long: (g, f, inside) => {
    const [x, y] = crown(f);
    rect(g, x + 2, y - 3, x + 2, y, 's');
    rect(g, x - 1, y - 4, x, y, 'b');
    rect(g, x, y - 3, x, y - 1, inside);
  },
  none: () => {},
};

export const drawBeastEars = (g: Grid, f: BeastFrame, look: BeastLook): void =>
  EARS[look.ears](g, f, look.earInside ?? 'a');
