// Frogs and toads, cute, facing right, hopping: a squat round body, a big
// eye bulging on top with the cute face (face.ts), a wide smile, a folded
// hind leg that kicks out straight as it leaps, a little front leg. Each
// look's size, eye and marks (frogLooks.ts): a red-eyed tree frog's red eyes
// and blue flanks, a poison dart frog's blue legs, a toad's warts...
// Slots: skin (base), legs and dark marks (shadow), belly and pale marks
// (highlight), red eyes and blush (accent), the glint (eye).
import { PLACEHOLDER_ART } from '../../../src/config/placeholderArt.ts';
import { blush, cuteEye } from './face.ts';
import { FROG_LOOKS, type FrogFrame, type FrogLook, type FrogLookName } from './frogLooks.ts';
import { ellipseOver } from './critterParts.ts';
import { ellipse, line, rect, set, type Grid, type Pose } from './grid.ts';

export interface FrogSpec {
  readonly plan: 'frog';
  readonly look: FrogLookName;
}

/** How high the body rides through a hop: squat, crouch, leap, land. */
const HOP = [0, -1, 3, 1];

export function drawFrog(g: Grid, pose: Pose, spec: FrogSpec): void {
  const look: FrogLook = FROG_LOOKS[spec.look];
  const [rx, ry] = look.body;
  const ground = PLACEHOLDER_ART.groundY;
  const lift = HOP[pose.phase % 4]!;
  const f: FrogFrame = {
    phase: pose.phase,
    cx: 11,
    cy: ground - ry - 1 - Math.max(0, lift),
    rx,
    ry,
    ground,
  };
  hindLeg(g, f, look, lift > 2);
  ellipse(g, f.cx, f.cy, rx, ry, 'b');
  ellipse(g, f.cx + rx * 0.5, f.cy - ry * 0.3, rx * 0.6, ry * 0.8, 'b'); // the head, forward
  ellipseOver(g, f.cx + 0.5, f.cy + ry * 0.6, rx - 1, ry * 0.45, ['b'], 'h'); // pale belly
  const front = Math.round(f.cx + rx * 0.6);
  line(
    g,
    front,
    Math.round(f.cy + ry * 0.5),
    front + 1,
    lift > 2 ? f.cy + ry + 1 : ground,
    look.legKey ?? 'b',
  );
  for (const mark of look.marks ?? []) mark(g, f);
  eye(g, f, look);
  const tip = Math.round(f.cx + rx * 1.1);
  line(g, tip - 3, Math.round(f.cy), tip, Math.round(f.cy - 1), 'o'); // the wide smile
}

/** The hind leg: a big folded thigh with the foot along the ground, or kicked straight back in a leap. */
function hindLeg(g: Grid, f: FrogFrame, look: FrogLook, leaping: boolean): void {
  const k = look.legKey ?? 'b';
  const [hx, hy] = [Math.round(f.cx - f.rx + 1), Math.round(f.cy + 1)];
  if (leaping) {
    line(g, hx, hy, hx - 4, hy + 3, k);
    line(g, hx + 1, hy, hx - 3, hy + 3, k);
    rect(g, hx - 6, hy + 3, hx - 4, hy + 3, look.toes ?? k);
    return;
  }
  ellipse(g, hx, hy, 2.5, 2, k);
  rect(g, hx - 2, f.ground, hx + 4, f.ground, k); // the long foot
  set(g, hx + 5, f.ground, look.toes ?? k);
}

/** The eye bulging on top of the head. */
function eye(g: Grid, f: FrogFrame, look: FrogLook): void {
  const [ex, ey] = [Math.round(f.cx + f.rx * 0.4), Math.round(f.cy - f.ry - 0.5)];
  if (look.eye === 'tiny') {
    set(g, ex + 1, ey + 1, 'o');
    set(g, ex + 1, ey, 'e');
    return;
  }
  ellipse(g, ex + 0.5, ey + 0.5, 1.8, 1.8, look.eyeRing ?? 'b');
  cuteEye(g, ex, ey);
  if (look.blush !== false) blush(g, ex + 1, ey + 3);
}
