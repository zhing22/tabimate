// Fish mouths (finfish.ts), a registry by kind (finfishLooks.ts): a little
// smile, a piranha's toothy underbite, a barracuda's jutting jaw, an
// anglerfish's great toothy gape, a blobfish's frown, a catfish's whiskers.
import type { FinFrame, FinLook, Mouth } from './finfishLooks.ts';
import { line, rect, set, type Grid } from './grid.ts';

type Draw = (g: Grid, f: FinFrame) => void;

const MOUTHS: Readonly<Record<Mouth, Draw>> = {
  smile: (g, { tip, cy }) => set(g, tip - 1, Math.round(cy + 1), 'o'),
  teeth: (g, { tip, cy }) => {
    const y = Math.round(cy + 1);
    rect(g, tip - 2, y + 1, tip, y + 1, 'b'); // the jutting lower jaw
    rect(g, tip - 2, y, tip - 1, y, 'h'); // a row of teeth
    set(g, tip, y, 'o');
  },
  jaw: (g, { tip, cy }) => {
    const y = Math.round(cy + 1);
    set(g, tip + 1, y, 'b'); // the long lower jaw, past the upper
    set(g, tip - 1, y, 'o');
    set(g, tip, y - 1, 'h'); // a fang
  },
  gape: (g, { tip, cy }) => {
    const y = Math.round(cy + 1);
    rect(g, tip - 3, y, tip, y + 2, 'o');
    for (let x = tip - 3; x <= tip; x += 2) {
      set(g, x, y, 'h'); // teeth above...
      set(g, x + 1, y + 2, 'h'); // ...and below
    }
  },
  frown: (g, { tip, cy }) => {
    const y = Math.round(cy + 2);
    set(g, tip - 3, y + 1, 'o');
    rect(g, tip - 2, y, tip - 1, y, 'o');
    set(g, tip, y + 1, 'o');
  },
  tube: () => {},
  whiskers: (g, { tip, cy, wag }) => {
    const y = Math.round(cy + 1);
    set(g, tip - 1, y, 'o');
    line(g, tip - 1, y + 1, tip - 3, y + 4 + Math.max(0, wag), 'o');
    line(g, tip, y + 1, tip + 1, y + 3, 'o');
  },
};

export const drawMouth = (g: Grid, f: FinFrame, look: FinLook): void =>
  MOUTHS[look.mouth ?? 'smile'](g, f);
