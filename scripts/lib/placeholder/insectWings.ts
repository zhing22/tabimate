// Insect wings (insect.ts), a registry by kind (insectLooks.ts): a bee's or
// fly's clear wings, folded over the back or buzzing above it in flight; a
// beetle's hard wing cases covering its back; a dragonfly's long wings; a
// mantis's or locust's wings folded flat along the body.
import type { InsectFrame, InsectLook, InsectWing } from './insectLooks.ts';
import { ellipse, line, type Grid } from './grid.ts';

type Layer = 'behind' | 'over';
type Draw = (g: Grid, f: InsectFrame, look: InsectLook, layer: Layer) => void;

const top = (f: InsectFrame, look: InsectLook) => f.by - look.thorax[1];

const WINGS: Readonly<Record<InsectWing, Draw>> = {
  buzz: (g, f, look, layer) => {
    if (!f.flying) {
      if (layer === 'over')
        ellipse(g, f.ax + 1, top(f, look) + 0.5, look.abdomen[0] - 0.5, 1.2, 'h');
      return;
    }
    const beat = f.phase % 2 ? 1 : -1;
    const [x, y] = [f.tx - 1, top(f, look) - 2 + beat];
    if (layer === 'behind') ellipse(g, x - 1, y - 1, 2, 2.5, 'h');
    else ellipse(g, x - 2.5, y + 0.5, 2.5, 1.8, 'h');
  },
  // Hard wing cases: a dome over the thorax and abdomen, a seam along the top.
  elytra: (g, f, look, layer) => {
    if (layer !== 'over') return;
    const [cx, rx] = [(f.ax + f.tx) / 2, (f.tx - f.ax) / 2 + look.thorax[0]];
    const ry = Math.max(look.abdomen[1], look.thorax[1]) + 0.5;
    ellipse(g, cx, f.by - 0.5, rx, ry, 'b');
    line(
      g,
      Math.round(cx - rx + 1),
      Math.round(f.by - ry),
      Math.round(cx + rx - 1),
      Math.round(f.by - ry),
      's',
    );
  },
  dragon: (g, f, look, layer) => {
    const beat = f.flying ? (f.phase % 2 ? 2 : -1) : 0;
    const y = top(f, look) - 1;
    if (f.flying) {
      const [rx, ry] = [1.5, 3];
      if (layer === 'behind') ellipse(g, f.tx - 2, y - ry + beat, rx, ry, 'h');
      else ellipse(g, f.tx + 0.5, y - ry + 1 + beat, rx, ry, 'h');
    } else if (layer === 'over') ellipse(g, f.ax + 2, y + 0.5, look.abdomen[0], 1, 'h');
  },
  folded: (g, f, look, layer) => {
    if (layer === 'over') ellipse(g, f.ax + 1, top(f, look) + 0.5, look.abdomen[0] + 0.5, 1, 'h');
  },
  none: () => {},
};

export const drawWings = (g: Grid, f: InsectFrame, look: InsectLook, layer: Layer): void =>
  WINGS[look.wings ?? 'none'](g, f, look, layer);
