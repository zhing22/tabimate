// Fish bodies that aren't an oval (finfishLooks*.ts): an eel's long wavy
// body, a seadragon's slim curved one with its leafy lobes, a flatfish's
// flat disc fringed with fin.
import type { FinFrame, FinLook } from './finfishLooks.ts';
import { ellipse, line, rect, set, type Grid, type Key } from './grid.ts';

/**
 * A long body waving from the tail to the head, a fin ribbon along it
 * (`ribbon`: under for an electric eel, over for a moray), a pale belly.
 */
export const eelBody =
  (ribbon: 'under' | 'over') =>
  (g: Grid, f: FinFrame): void => {
    const x0 = Math.round(f.cx - f.rx);
    for (let x = x0; x <= f.tip - 2; x++) {
      const t = (f.tip - x) / (f.tip - x0); // 0 at the head, 1 at the tail
      const y = Math.round(f.cy + Math.sin(x * 0.7 + f.phase * 1.6) * t * 1.5);
      const half = t > 0.85 ? 0 : 1;
      rect(g, x, y - half, x, y + half, 'b');
      set(g, x, y + half, 'h');
      set(g, x, ribbon === 'under' ? y + half + 1 : y - half - 1, 's');
    }
    ellipse(g, f.tip - 2, f.cy, 2.5, 2, 'b');
    rect(g, f.tip - 3, Math.round(f.cy + 1), f.tip - 1, Math.round(f.cy + 2), 'h');
  };

/** A leafy lobe on a stalk, swaying: the stalk and a little leaf across its end. */
function leaf(g: Grid, x: number, y: number, dy: number, sway: number, k: Key): void {
  line(g, x, y, x + sway, y + dy, k);
  set(g, x + sway - 1, y + dy, k);
  set(g, x + sway + 1, y + dy, k);
}

/** A seadragon: a slim body, a tube of a snout, a tail curling down, leafy lobes all over. */
export function dragonBody(g: Grid, f: FinFrame): void {
  const { cx, cy, rx, ry, tip, wag } = f;
  const x0 = Math.round(cx - rx);
  line(g, x0, cy, x0 - 2, cy + 3, 'b'); // the tail, curling down
  line(g, x0 - 2, cy + 3, x0 - 1, cy + 5, 'b');
  ellipse(g, cx, cy, rx, ry, 'b');
  ellipse(g, tip - 1.5, cy - 1, 2, 1.8, 'b'); // the head, raised
  rect(g, tip, Math.round(cy - 1), tip + 3, Math.round(cy - 1), 'b'); // the snout
  for (const [dx, dy] of [
    [-2, -3],
    [1, -3],
    [2, 3],
    [-2, 3],
    [-6, 2],
  ] as const)
    leaf(
      g,
      Math.round(cx + dx),
      Math.round(cy + Math.sign(dy) * ry),
      dy,
      wag * Math.sign(dx + 0.5),
      's',
    );
  leaf(g, tip - 2, Math.round(cy - 3), -2, wag, 's'); // and one on its head
}

/** A flatfish: a flat round disc with a fringe of fin all round. */
export function flatBody(g: Grid, f: FinFrame, look: FinLook): void {
  const { cx, cy, rx, ry, wag } = f;
  ellipse(g, cx, cy + wag * 0.3, rx + 1, ry + 1, look.finKey ?? 's');
  ellipse(g, cx, cy, rx, ry, 'b');
}
