// What sets a small mammal's coat apart (critter.ts), a registry by kind
// (critterLooks.ts): a hedgehog's spines with pale tips, a pangolin's rows of
// scales, an armadillo's bands, a porcupine's quills, a honey badger's
// silver cape; then what goes over the head: a raccoon's mask, a badger's
// stripes, a red panda's white cheeks, a hamster's stuffed cheeks.
import type { CoatKind, CritterLook } from './critterLooks.ts';
import { MORE_BODY, MORE_HEAD } from './critterCoatsMore.ts';
import { WATER_BODY, WATER_HEAD } from './critterCoatsWater.ts';
import { ellipseOver, type Frame } from './critterParts.ts';
import { ellipse, get, line, rect, set, type Grid, type Key } from './grid.ts';

type Coat = (g: Grid, f: Frame) => void;

/** Every pixel of one key around the body, for patterns. */
function eachKey(g: Grid, f: Frame, on: Key, paint: (x: number, y: number) => Key | null): void {
  for (let y = Math.floor(f.by - f.ry - 1); y <= Math.ceil(f.by + f.ry); y++)
    for (let x = Math.floor(f.bx - f.rx - 1); x <= Math.ceil(f.bx + f.rx + 1); x++) {
      if (get(g, x, y) !== on) continue;
      const k = paint(x, y);
      if (k) set(g, x, y, k);
    }
}

/** Every body pixel (the fur), for patterns. */
const eachBody = (g: Grid, f: Frame, paint: (x: number, y: number) => Key | null) =>
  eachKey(g, f, 'b', paint);

const BODY: Partial<Record<CoatKind, Coat>> = {
  // A dome of dark spines over the back and rump, spiky all along its edge,
  // with pale tips scattered through it; the tan face and feet peek out.
  spines: (g, f) => {
    const { bx, by, rx, ry } = f;
    ellipse(g, bx - 0.5, by - 0.5, rx + 0.5, ry + 0.5, 's');
    for (let a = 0.15; a < 1; a += 0.13) {
      const t = Math.PI * a; // around the dome's top, back to front
      const x = Math.round(bx - 0.5 - Math.cos(t) * (rx + 1.5));
      const y = Math.round(by - 0.5 - Math.sin(t) * (ry + 1.5));
      set(g, x, y, 's');
    }
    eachKey(g, f, 's', (x, y) => ((y % 2 === 0 ? x : x + 2) % 4 === 0 ? 'h' : null));
  },
  // Overlapping scales in rows, like shingles: each row's lower edge dark.
  scales: (g, f) =>
    eachBody(g, f, (x, y) => {
      const row = y - Math.round(f.by - f.ry);
      if (y > f.by + 1) return null;
      return row % 2 === 1 && (x + (row % 4 === 1 ? 0 : 2)) % 4 !== 0 ? 's' : null;
    }),
  // The shell's bands across its middle, a pale skirt along its rim.
  bands: (g, f) => {
    eachBody(g, f, (x, y) =>
      y <= f.by + 1 && Math.abs(x - f.bx) < f.rx - 1.5 && (x - Math.round(f.bx)) % 2 === 0
        ? 's'
        : null,
    );
    ellipseOver(g, f.bx, f.by + f.ry - 0.5, f.rx + 0.5, 1, ['b', 's'], 'h');
  },
  // Long pale-tipped quills over the back and rump, sweeping backwards.
  quills: (g, f) => {
    const { bx, by, rx, ry } = f;
    for (let i = 0; i < 7; i++) {
      const t = Math.PI * (0.2 + i * 0.1);
      const x = Math.round(bx - Math.cos(t) * rx);
      const y = Math.round(by - Math.sin(t) * ry);
      line(g, x, y, x - 3, y - 2, 's');
      set(g, x - 3, y - 2, 'h'); // pale tips
    }
    eachBody(g, f, (x, y) => (y < f.by && (x + y) % 3 === 0 ? 'h' : null)); // pale streaks
  },
  cape: (g, f) => eachBody(g, f, (_x, y) => (y < f.by ? 'h' : null)),
  wrinkles: (g, f) =>
    eachBody(g, f, (x, y) => ((x + 1) % 3 === 0 && y > f.by - f.ry + 1 ? 's' : null)),
  patches: (g, f) => ellipseOver(g, f.bx - 1.5, f.by - 1, 2.5, 2, ['b', 'h'], 's'),
  // A Tasmanian devil's white band across the chest, and a white spot on the rump.
  'chest-band': (g, f) => {
    eachBody(g, f, (x, y) =>
      Math.abs(x - (f.bx + f.rx - 3.5)) < 1.2 && y > f.by - f.ry + 1 && y < f.by + f.ry
        ? 'h'
        : null,
    );
    ellipseOver(g, f.bx - f.rx + 1.5, f.by - 1, 0.8, 0.8, ['b'], 'h');
  },
  ...MORE_BODY,
  ...WATER_BODY,
  membrane: (g, { bx, by, rx, ry }) => {
    const y = Math.round(by + ry);
    rect(g, Math.round(bx - rx + 2), y, Math.round(bx + rx - 2), y, 'b');
    rect(g, Math.round(bx - rx + 3), y + 1, Math.round(bx + rx - 3), y + 1, 'h'); // the gliding fold
  },
};

const HEAD: Partial<Record<CoatKind, Coat>> = {
  ...MORE_HEAD,
  ...WATER_HEAD,
  // Spines run onto the back of the head.
  spines: (g, { hx, hy }) => ellipseOver(g, hx - 2, hy - 1.5, 1.5, 2, ['b'], 's'),
  cape: (g, { hx, hy }) => {
    for (let y = hy - 4; y < hy - 1; y++)
      for (let x = hx - 4; x <= hx + 1; x++) if (get(g, x, y) === 'b') set(g, x, y, 'h');
  },
  // A white face with a broad black stripe from near the nose, over the
  // eye, back to the ear.
  badger: (g, { hx, hy, tip }) => {
    ellipseOver(g, hx + 0.5, hy, 3.5, 2.8, ['b', 's'], 'h');
    line(g, tip - 2, hy, hx - 2, hy - 2, 'o');
    line(g, tip - 2, hy + 1, hx - 2, hy - 1, 'o');
    set(g, hx + 1, hy - 1, 'e'); // the eye's glint, in the stripe
  },
  // The bandit mask over the eyes, pale brows above and a pale muzzle.
  mask: (g, { hx, hy, tip }) => {
    rect(g, hx - 2, hy - 2, hx + 2, hy - 2, 'h');
    rect(g, hx - 2, hy - 1, hx + 2, hy, 'o');
    rect(g, hx + 2, hy + 1, tip - 1, hy + 1, 'h');
    set(g, hx + 1, hy - 1, 'e');
  },
  // White cheeks, a white dot over the eye, white-rimmed ears.
  'red-panda': (g, { hx, hy, tip }) => {
    rect(g, hx + 1, hy + 1, tip - 1, hy + 2, 'h');
    set(g, hx + 1, hy - 2, 'h');
    set(g, hx - 2, hy - 3, 'h');
  },
  // An opossum's white face, the eye ringed dark.
  'pale-face': (g, { hx, hy, tip }) => {
    ellipseOver(g, hx + 1, hy + 0.5, 3.5, 3, ['b', 's'], 'h');
    rect(g, hx - 1, hy - 1, hx + 1, hy, 'o');
    set(g, hx + 1, hy - 1, 'e');
    set(g, tip, hy + 1, 'a');
  },
  // Stuffed cheek pouches: a round pale puff under the eye.
  cheeks: (g, { hx, hy }) => ellipseOver(g, hx + 0.5, hy + 2, 1.5, 1, ['b', 's'], 'h'),
  // A dark smudge around each eye, wider than the eye: watchful.
  'eye-patches': (g, { hx, hy }) => {
    rect(g, hx - 1, hy - 1, hx + 1, hy, 'o');
    set(g, hx + 1, hy - 1, 'e');
  },
};

export const drawCoat = (g: Grid, f: Frame, look: CritterLook): void => {
  if (look.coat) BODY[look.coat]?.(g, f);
};

export const drawCoatOverHead = (g: Grid, f: Frame, look: CritterLook): void => {
  if (look.coat) HEAD[look.coat]?.(g, f);
};
