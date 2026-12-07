// The coats of the monotremes and otters (critterCoats.ts): an echidna's
// pale spines with dark tips and its dark tube of a snout, a platypus's dark
// duck bill, an otter's pale whiskered muzzle and throat, a giant otter's
// cream throat blotch, a sea otter's pale head and the clam it holds.
import { ellipseOver, type Frame } from './critterParts.ts';
import { ellipse, get, line, rect, set, type Grid } from './grid.ts';

type Coat = (g: Grid, f: Frame) => void;

/** The snout past the head in another colour (a bill, a tube). */
function snout(g: Grid, { hx, hy, tip }: Frame, k: 'o' | 's'): void {
  for (let y = hy - 1; y <= hy + 3; y++)
    for (let x = hx + 2; x <= tip; x++) if (get(g, x, y) !== '.') set(g, x, y, k);
}

export const WATER_BODY = {
  // A dome of pale spines over the back, dark-tipped all along its edge.
  echidna: (g, { bx, by, rx, ry }) => {
    ellipse(g, bx - 0.5, by - 0.5, rx + 0.5, ry + 0.5, 'h');
    for (let a = 0.15; a < 1; a += 0.13) {
      const t = Math.PI * a;
      const x = Math.round(bx - 0.5 - Math.cos(t) * (rx + 1.5));
      const y = Math.round(by - 0.5 - Math.sin(t) * (ry + 1.5));
      set(g, x, y, 's');
    }
  },
  // A clam held on its chest.
  clam: (g, { bx, by, rx }) => {
    ellipse(g, bx + rx - 0.5, by - 1, 1.5, 1, 'h');
    line(g, bx + rx - 1, by - 1, bx + rx, by - 1, 's');
  },
} satisfies Record<string, Coat>;

export const WATER_HEAD = {
  echidna: (g, f) => snout(g, f, 's'),
  // A flat dark duck bill, its nostrils on top.
  bill: (g, f) => {
    snout(g, f, 's');
    set(g, f.tip - 1, f.hy, 'o');
  },
  otter: (g, { hx, hy, tip }) => {
    rect(g, hx + 1, hy + 1, tip - 1, hy + 2, 'h'); // a pale muzzle and throat
    set(g, tip - 1, hy + 1, 'o'); // whiskers
    set(g, tip - 2, hy + 2, 'o');
  },
  'throat-patch': (g, { hx, hy }) => ellipseOver(g, hx, hy + 2.5, 1.5, 1, ['b', 's'], 'h'),
  // A sea otter's pale grey head.
  clam: (g, { hx, hy }) => ellipseOver(g, hx + 0.5, hy, 3, 2.5, ['b', 's'], 'h'),
} satisfies Record<string, Coat>;
