// Lobsters, shrimp and krill, cute, facing right: a carapace and a curving
// tail of segments ending in a fan that flicks, an eye up on a stalk with
// the cute face (face.ts) and a smile, long antennae sweeping back, legs
// stepping. Each look's size, claws and marks (shrimpLooks.ts): a lobster's
// big claws, a mantis shrimp's folded clubs and rainbow bands, krill's
// see-through pink and big eyes.
// Slots: the shell (base), bands and far parts (shadow), antennae, tips and
// pale marks (highlight), blush (accent), the glint (eye).
import { PLACEHOLDER_ART } from '../../../src/config/placeholderArt.ts';
import { blush, cuteEye } from './face.ts';
import { ellipse, line, set, swing, type Grid, type Pose } from './grid.ts';
import {
  SHRIMP_LOOKS,
  type ShrimpFrame,
  type ShrimpLook,
  type ShrimpLookName,
} from './shrimpLooks.ts';

export interface ShrimpSpec {
  readonly plan: 'shrimp';
  readonly look: ShrimpLookName;
}

export function drawShrimp(g: Grid, pose: Pose, spec: ShrimpSpec): void {
  const look: ShrimpLook = SHRIMP_LOOKS[spec.look];
  const ground = PLACEHOLDER_ART.groundY;
  const [rx, ry] = look.carapace;
  const f: ShrimpFrame = {
    phase: pose.phase,
    s: swing(pose.phase),
    cx: 21 - rx - look.reach,
    cy: ground - look.legLen - ry - (pose.phase % 2),
    rx,
    ry,
    ground,
  };
  antennae(g, f, look);
  legs(g, f, look);
  tail(g, f, look);
  ellipse(g, f.cx, f.cy, rx, ry, 'b');
  for (const mark of look.marks ?? []) mark(g, f);
  const [ex, ey] = [Math.round(f.cx + rx * 0.4), Math.round(f.cy - ry - 2)];
  line(g, ex, Math.round(f.cy - ry + 1), ex, ey + 1, 's'); // the eye stalk
  ellipse(g, ex + 0.5, ey + 0.5, look.eye, look.eye, 'b');
  cuteEye(g, ex, ey);
  if (look.blush !== false) blush(g, Math.round(f.cx + rx * 0.3), Math.round(f.cy));
  set(g, Math.round(f.cx + rx - 0.5), Math.round(f.cy + 1), 'o'); // a smile
  for (const mark of look.top ?? []) mark(g, f);
}

/** The tail: segments curving back and down, a fan at the end flicking. */
function tail(g: Grid, f: ShrimpFrame, look: ShrimpLook): void {
  const flick = f.phase % 2;
  const n = look.segments;
  let x = f.cx - f.rx + 0.5;
  for (let i = 0; i < n; i++) {
    const r = look.carapace[1] * (1 - i * 0.12);
    x -= r * 1.1;
    const y = f.cy + i * 0.6 + (i === n - 1 ? flick : 0);
    ellipse(g, x, y, r, r, i % 2 ? (look.band ?? 'b') : 'b');
  }
  const [tx, ty] = [Math.round(x - 1.5), Math.round(f.cy + n * 0.6 + flick)];
  for (const dy of [-2, -1, 0, 1, 2]) line(g, tx + 1, ty, tx - 1, ty + dy, 'b'); // the tail fan
}

/** Walking legs under the carapace, stepping. */
function legs(g: Grid, f: ShrimpFrame, look: ShrimpLook): void {
  const top = Math.round(f.cy + f.ry - 1);
  for (let i = 0; i < 3; i++) {
    const x = Math.round(f.cx - f.rx + 1 + i * 1.5);
    const step = i % 2 ? f.s : -f.s;
    line(g, x, top, x + 1 + step, f.ground, look.legKey ?? 'h');
  }
}

/** Two antennae from the head sweeping up and back over the body. */
function antennae(g: Grid, f: ShrimpFrame, look: ShrimpLook): void {
  const [x, y] = [Math.round(f.cx + f.rx - 1), Math.round(f.cy - 1)];
  const sway = f.phase % 2;
  line(g, x, y, x + 2, y - 4, 'h');
  line(g, x + 2, y - 4, x - look.antennae, y - 7 + sway, 'h');
  line(g, x + 1, y, x + 3, y - 2, 'h');
}
