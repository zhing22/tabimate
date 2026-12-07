// Marks several lizards share (lizardLooks*.ts): a spiky crest along the
// back, spikes all over, spots, bands, a stripe along the side, a dewlap,
// a forked tongue flicking.
import type { LizardFrame, LizardMark } from './lizardLooks.ts';
import { get, rect, set, type Grid, type Key } from './grid.ts';

/** Every scale of the body (not the belly), for patterns. */
export function eachScale(g: Grid, f: LizardFrame, k: (x: number, y: number) => Key | null): void {
  for (let y = Math.floor(f.by - f.ry); y <= Math.ceil(f.by + f.ry); y++)
    for (let x = Math.floor(f.bx - f.rx); x <= Math.ceil(f.bx + f.rx); x++) {
      if (get(g, x, y) !== 'b') continue;
      const to = k(x, y);
      if (to) set(g, x, y, to);
    }
}

/** The top of the drawing in column x. */
function topOf(g: Grid, x: number): number {
  for (let y = 0; y < g.size; y++) if (get(g, x, y) !== '.') return y;
  return g.size;
}

/** A crest of spikes along the back, from the rump to the back of the head. */
export const crest =
  (k: Key, every = 2): LizardMark =>
  (g, f) => {
    for (let x = Math.round(f.bx - f.rx + 1); x < f.hx - 1; x += every) {
      const y = topOf(g, x);
      if (y < f.by) set(g, x, y - 1, k);
    }
  };

/** Little spikes all round the body's outline (a thorny devil's). */
export const spikes =
  (k: Key): LizardMark =>
  (g, f) => {
    for (let x = Math.round(f.bx - f.rx); x <= f.bx + f.rx; x += 2) {
      const y = topOf(g, x);
      if (y < f.by) set(g, x, y - 1, k);
    }
  };

/** Spots in a scattered grid, `every` px apart. */
export const spots =
  (k: Key, every: number, shift = 0): LizardMark =>
  (g, f) =>
    eachScale(g, f, (x, y) => ((x * 2 + y * 3 + shift) % every === 0 ? k : null));

/** Bands across the body, every `every` px. */
export const bands =
  (k: Key, every: number): LizardMark =>
  (g, f) =>
    eachScale(g, f, (x) => (x % every === 0 ? k : null));

/** A stripe along the side. */
export const sideStripe =
  (k: Key): LizardMark =>
  (g, f) =>
    eachScale(g, f, (_x, y) => (y === Math.round(f.by) ? k : null));

/** A dewlap hanging under the chin. */
export const dewlap =
  (k: Key): LizardMark =>
  (g, { hx, hy, r }) => {
    rect(g, hx - 1, Math.round(hy + r * 0.85), hx + 1, Math.round(hy + r * 0.85 + 1), k);
    set(g, hx, Math.round(hy + r * 0.85 + 2), k);
  };

/** A forked tongue, flicking out every other frame. */
export const tongue: LizardMark = (g, { tip, hy, phase }) => {
  if (phase % 2) return;
  const y = Math.round(hy + 1);
  set(g, tip + 1, y, 'a');
  set(g, tip + 1, y + 1, 'a');
};
