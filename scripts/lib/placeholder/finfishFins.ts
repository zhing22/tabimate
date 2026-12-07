// Fish fins and tails (finfish.ts), registries by kind (finfishLooks.ts): a
// forked tail, a goldfish's flowing fan, a tuna's crescent, a sunfish's
// frill; a small dorsal, a tall one, a clownfish's round one, a lionfish's
// spines, a swordfish's sickle...
import type { Dorsal, FinFrame, FinLook, FinTail } from './finfishLooks.ts';
import { ellipse, line, rect, set, type Grid, type Key } from './grid.ts';

type Part = (g: Grid, f: FinFrame, k: Key) => void;

/** Where the tail joins the body. */
const rear = (f: FinFrame) => [Math.round(f.cx - f.rx), Math.round(f.cy)] as const;

const TAILS: Readonly<Record<FinTail, Part>> = {
  fork: (g, f, k) => {
    const [x, y] = rear(f);
    for (const t of [-3, -2, -1, 1, 2, 3]) line(g, x, y, x - 3, y + t + f.wag, k);
    set(g, x - 1, y + f.wag, k);
  },
  // A goldfish's double fan, long and flowing.
  fan: (g, f, k) => {
    const [x, y] = rear(f);
    ellipse(g, x - 3, y - 2 + f.wag * 0.5, 2.5, 1.5, k);
    ellipse(g, x - 3, y + 2 + f.wag * 0.5, 2.5, 1.5, k);
    set(g, x - 1, y, k);
  },
  // A tuna's or swordfish's crescent on a slim stalk.
  crescent: (g, f, k) => {
    const [x, y] = rear(f);
    rect(g, x - 2, y, x, y, k);
    for (const dx of [2, 3]) {
      line(g, x - dx, y, x - 4, y - 4 + f.wag, k);
      line(g, x - dx, y, x - 4, y + 4 + f.wag, k);
    }
  },
  round: (g, f, k) => {
    const [x, y] = rear(f);
    ellipse(g, x - 1.5, y + f.wag * 0.5, 2, 2.5, k);
  },
  // A sunfish has no tail, only a scalloped frill along its back edge.
  frill: (g, f, k) => {
    const [x, y] = rear(f);
    const h = Math.round(f.ry - 1);
    rect(g, x - 1, y - h, x, y + h, k);
    for (let dy = -h + 1; dy < h; dy += 2) set(g, x - 2, y + dy + (f.wag > 0 ? 1 : 0), k);
  },
  // A manatee's round paddle of a tail, flat, seen edge-on, beating.
  paddle: (g, f, k) => {
    const [x, y] = rear(f);
    ellipse(g, x - 2.5, y + f.wag * 0.5, 3, 1.2, k);
  },
  // A dolphin's flat flukes, seen edge-on, beating up and down.
  flukes: (g, f, k) => {
    const [x, y] = rear(f);
    rect(g, x - 2, y, x, y, k);
    line(g, x - 2, y, x - 4, y - 1 + f.wag, k);
    line(g, x - 2, y, x - 4, y + 1 + f.wag, k);
    set(g, x - 5, y + f.wag, k);
  },
  none: () => {},
};

const top = (f: FinFrame) => Math.round(f.cy - f.ry);
const bottom = (f: FinFrame) => Math.round(f.cy + f.ry);

const DORSALS: Readonly<Record<Dorsal, Part>> = {
  small: (g, f, k) => {
    const [x, y] = [Math.round(f.cx - 1), top(f)];
    rect(g, x, y - 1, x + 2, y - 1, k);
    set(g, x, y - 2, k);
  },
  tall: (g, f, k) => {
    const [x, y] = [Math.round(f.cx), top(f)];
    for (let i = 0; i < 4; i++) line(g, x - 2 + i, y, x - 3, y - 4, k);
  },
  round: (g, f, k) => ellipse(g, f.cx - 1, top(f), 3, 1.5, k),
  // A lionfish's long red spines, spread apart.
  spiky: (g, f) => {
    const y = top(f);
    for (let x = Math.round(f.cx - 4); x <= f.cx + 2; x += 2) line(g, x, y, x - 1, y - 5, 's');
  },
  crescent: (g, f, k) => {
    const [x, y] = [Math.round(f.cx + 1), top(f)];
    line(g, x, y, x - 2, y - 5, k);
    line(g, x - 1, y, x - 3, y - 4, k);
    line(g, x - 2, y, x - 3, y - 3, k);
  },
  double: (g, f, k) => {
    const y = top(f) - 1;
    rect(g, Math.round(f.cx - 3), y, Math.round(f.cx - 2), y, k);
    set(g, Math.round(f.cx - 3), y - 1, k);
    set(g, Math.round(f.cx + 2), y, k);
  },
  ridge: () => {}, // drawn with the eel's body
  none: () => {},
};

export const drawTail = (g: Grid, f: FinFrame, look: FinLook): void =>
  TAILS[look.tail](g, f, look.finKey ?? 'b');

/** The fins behind the body (dorsal, anal, belly fin), or the near side fin in front. */
export function drawFins(g: Grid, f: FinFrame, look: FinLook, side: 'behind' | 'front'): void {
  const k = look.finKey ?? 'b';
  if (side === 'behind') {
    DORSALS[look.dorsal](g, f, k);
    if (look.anal) {
      const [x, y] = [Math.round(f.cx), bottom(f)];
      for (let i = 0; i < 4; i++) line(g, x - 2 + i, y, x - 3, y + 4, k);
    } else if (look.dorsal !== 'ridge') set(g, Math.round(f.cx), bottom(f) + 1, k);
    return;
  }
  if (look.dorsal === 'ridge') return;
  const x = Math.round(f.cx + f.rx * 0.2);
  line(g, x, Math.round(f.cy + 1), x - 2, Math.round(f.cy + 2) + f.wag, 's'); // side fin, paddling
}
