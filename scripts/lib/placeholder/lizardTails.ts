// Lizard tails (lizard.ts), a registry by kind (lizardLooks.ts): a long tail
// tapering along the ground, its tip swaying; a chameleon's tail curled into
// a spiral; a gecko's or gila monster's short fat tail. Bands go on after.
import type { LizardFrame, LizardLook, LizardTail } from './lizardLooks.ts';
import { ellipse, get, rect, set, type Grid } from './grid.ts';

type Draw = (g: Grid, f: LizardFrame) => void;

/** Where the tail leaves the body. */
const root = (f: LizardFrame) =>
  [Math.round(f.bx - f.rx + 1), Math.round(f.by + f.ry * 0.3)] as const;

const TAILS: Readonly<Record<LizardTail, Draw>> = {
  long: (g, f) => {
    const [x0, y0] = root(f);
    const n = x0 - 2;
    for (let i = 1; i <= n; i++) {
      const fall = Math.min(Math.round(i * 0.6), f.ground - 1 - y0);
      const sway = i > n - 2 ? -Math.max(0, f.s) : 0;
      const y = y0 + fall + sway;
      set(g, x0 - i, y, 'b');
      if (i < n * 0.6) set(g, x0 - i, y - 1, 'b'); // thick near the body
    }
  },
  // Curled into a spiral at the end, the curl rocking a little.
  curl: (g, f) => {
    const [x0, y0] = root(f);
    rect(g, x0 - 2, y0, x0, y0 + 1, 'b');
    const [cx, cy] = [x0 - 4, y0 + 2 + Math.max(0, f.s)];
    ellipse(g, cx, cy, 2, 2, 'b');
    set(g, cx, cy, '.'); // the hole in the middle of the spiral
  },
  fat: (g, f) => {
    const [x0, y0] = root(f);
    ellipse(g, x0 - 2.5, y0 + 0.5, 2.5, 1.5, 'b');
    set(g, x0 - 5, y0 + 1 + Math.max(0, f.s), 'b'); // its point
  },
};

export function drawLizardTail(g: Grid, f: LizardFrame, look: LizardLook): void {
  TAILS[look.tail](g, f);
  const bands = look.tailBands;
  if (!bands) return;
  const end = Math.round(f.bx - f.rx);
  for (let y = 0; y < g.size; y++)
    for (let x = 0; x <= end; x += 2) if (get(g, x, y) === 'b') set(g, x, y, bands);
}
