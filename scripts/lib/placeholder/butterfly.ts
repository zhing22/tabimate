// Butterflies, cute, facing right: a slim body, a round head with the cute
// face (face.ts) and antennae, and two pairs of wings spread in a V over it
// that beat as they flap (the flap tag) or rest together upright while
// perched (walk),
// each look's own wing shape and pattern (butterflyLooks.ts): a monarch's
// black veins and white-dotted border, a morpho's blue, a birdwing's green
// bands...
// Slots: the wings (base), the body, veins and borders (shadow), pale spots
// and bands (highlight), blush (accent), the glint (eye); black marks are
// outline-dark.
import { PLACEHOLDER_ART } from '../../../src/config/placeholderArt.ts';
import {
  BUTTERFLY_LOOKS,
  type ButterflyLook,
  type ButterflyLookName,
  type Wing,
} from './butterflyLooks.ts';
import { blush, cuteEye } from './face.ts';
import { ellipse, get, line, set, type Grid, type Pose } from './grid.ts';

export interface ButterflySpec {
  readonly plan: 'butterfly';
  readonly look: ButterflyLookName;
}

/** How far the wings spread apart (degrees from upright) through a flap, and while perched. */
const SPREAD = [45, 30, 12, 30];
const PERCHED = [28, 28, 22, 22];
const FLY_Y = 17;

export function drawButterfly(g: Grid, pose: Pose, spec: ButterflySpec): void {
  const look: ButterflyLook = BUTTERFLY_LOOKS[spec.look];
  const flying = pose.mode === 'flap';
  const by = flying ? FLY_Y + (pose.phase % 2) : PLACEHOLDER_ART.groundY - 2;
  const spread = (flying ? SPREAD : PERCHED)[pose.phase % 4]!;
  const bx = 11;
  // Far wings first (up and back), then the near ones (up and forward) over them.
  wing(g, bx - 1, by - 2, -95 - spread * 0.6, look.hind, 'hind', look);
  wing(g, bx, by - 2, -90 - spread, look.fore, 'fore', look);
  if (look.tails) tail(g, bx - 1, by - 2, -140 + spread * 0.3, look.hind[0]);
  wing(g, bx - 1, by - 2, -140 + spread * 0.3, look.hind, 'hind', look);
  wing(g, bx, by - 2, -90 + spread * 0.6, look.fore, 'fore', look);
  body(g, bx, by, look, flying);
}

/**
 * One wing from its hinge at (x, y), pointing at `angle` degrees (0 is
 * forward, -90 up): an ellipse `length` long and `width` wide, rimmed
 * dark so the wings read apart, its pattern by place along and across it.
 */
function wing(
  g: Grid,
  x: number,
  y: number,
  angle: number,
  [length, width]: readonly [number, number],
  which: Wing,
  look: ButterflyLook,
): void {
  const [c, s] = [Math.cos((angle * Math.PI) / 180), Math.sin((angle * Math.PI) / 180)];
  const [cx, cy] = [x + (c * length) / 2, y + (s * length) / 2];
  const [rx, ry] = [length / 2, width / 2];
  const reach = Math.ceil(Math.max(rx, ry) + 1);
  for (let py = Math.floor(cy - reach); py <= cy + reach; py++)
    for (let px = Math.floor(cx - reach); px <= cx + reach; px++) {
      const [dx, dy] = [px - cx, py - cy];
      const u = (dx * c + dy * s) / (rx + 0.5);
      const v = (-dx * s + dy * c) / (ry + 0.5);
      const d = u * u + v * v;
      if (d > 1.25) continue;
      if (d > 1) {
        if (get(g, px, py) === '.') set(g, px, py, 'o'); // the dark rim
        continue;
      }
      set(g, px, py, look.pattern(which, u, v) ?? 'b');
    }
}

/** A long tail trailing from a hindwing, past its tip (a luna moth's). */
function tail(g: Grid, x: number, y: number, angle: number, length: number): void {
  const rad = (angle * Math.PI) / 180;
  const [c, s] = [Math.cos(rad), Math.sin(rad)];
  line(g, x, y, Math.round(x + c * (length + 4)), Math.round(y + s * (length + 4) + 2), 'b');
}

function body(g: Grid, bx: number, by: number, look: ButterflyLook, flying: boolean): void {
  const k = look.body ?? 's';
  ellipse(g, bx - 2, by, 2.5, 0.6, k); // the abdomen, slim
  if (!flying) for (const x of [bx, bx + 2]) set(g, x, by + 2, 's'); // legs, perched
  const [hx, hy] = [bx + 3, by - 1];
  ellipse(g, hx, hy, 2, 1.8, look.head ?? k);
  line(g, hx, hy - 2, hx + 2, hy - 5, 's'); // antennae, clubbed at the tips
  line(g, hx - 1, hy - 2, hx, hy - 5, 's');
  set(g, hx + 3, hy - 5, 's');
  set(g, hx + 1, hy - 5, 's');
  cuteEye(g, hx, hy - 1);
  if (look.blush !== false) blush(g, hx - 1, hy + 1);
}
