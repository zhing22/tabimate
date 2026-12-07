// Turtles and tortoises, cute, facing right: a shell with its pattern of
// scutes and a pale rim, a big round head poking out with the cute face
// (face.ts) and a smile. Sea turtles paddle with long front flippers under a
// flat shell; tortoises plod on stumpy legs under a high dome, neck
// stretched out. Each look's shell pattern and marks (turtleLooks.ts): a
// hawksbill's tortoiseshell and hooked beak, a leatherback's ridges, a
// Hermann's black blotches...
// Slots: the shell (base), its seams and dark marks (shadow), skin, rim and
// pale marks (highlight), blush (accent), the glint (eye).
import { PLACEHOLDER_ART } from '../../../src/config/placeholderArt.ts';
import { blush, cuteEye } from './face.ts';
import { ellipse, get, line, rect, set, swing, type Grid, type Pose } from './grid.ts';
import {
  TURTLE_LOOKS,
  type TurtleFrame,
  type TurtleLook,
  type TurtleLookName,
} from './turtleLooks.ts';

export interface TurtleSpec {
  readonly plan: 'turtle';
  readonly look: TurtleLookName;
}

export function drawTurtle(g: Grid, pose: Pose, spec: TurtleSpec): void {
  const look: TurtleLook = TURTLE_LOOKS[spec.look];
  const f = frameFor(look, pose.phase);
  if (look.kind === 'sea') flippers(g, f, 's', 1);
  else feet(g, f, 's', 1);
  shell(g, f, look);
  if (look.kind === 'sea') flippers(g, f, 'h', 0);
  else feet(g, f, 'h', 0);
  head(g, f, look);
  for (const mark of look.marks ?? []) mark(g, f);
}

function frameFor(look: TurtleLook, phase: number): TurtleFrame {
  const ground = PLACEHOLDER_ART.groundY;
  const [rx, ry] = look.shell;
  const bob = phase % 2;
  const sea = look.kind === 'sea';
  // The head's front at x 21, the neck and shell behind it.
  const hx = Math.round(21 - look.head + 0.5);
  const sx = Math.round(hx - look.head - (look.neck ?? 0) - rx + 0.5);
  const sy = sea ? 13 + bob : ground - 3 - Math.round(ry * 0.6) - bob;
  const hy = Math.round(sy - (sea ? 0.5 : 1 + (look.neck ?? 0) * 0.5));
  return { ground, phase, s: swing(phase), sx, sy, rx, ry, hx, hy, r: look.head };
}

/** The shell: a dome on a flat underside, its pattern, a pale rim along the bottom. */
function shell(g: Grid, f: TurtleFrame, look: TurtleLook): void {
  const { sx, sy, rx, ry } = f;
  const bottom = Math.round(sy + ry * (look.kind === 'sea' ? 0.6 : 0.5));
  ellipse(g, sx, sy, rx, ry, 'b');
  for (let y = bottom + 1; y <= sy + ry + 1; y++)
    rect(g, Math.round(sx - rx - 1), y, Math.round(sx + rx + 1), y, '.');
  for (let y = Math.round(sy - ry); y <= bottom; y++)
    for (let x = Math.round(sx - rx); x <= sx + rx; x++) {
      if (get(g, x, y) !== 'b') continue;
      const k = look.pattern(x - sx, y - sy, f);
      if (k) set(g, x, y, k);
    }
  rect(g, Math.round(sx - rx + 1), bottom, Math.round(sx + rx - 1), bottom, 'h'); // the rim
}

/** A sea turtle's flippers: the front one long, rowing; a small one behind. */
function flippers(g: Grid, f: TurtleFrame, k: 'h' | 's', dx: number): void {
  const [x, y] = [Math.round(f.sx + f.rx * 0.4) + dx, Math.round(f.sy + f.ry * 0.5)];
  const stroke = [2, 1, 0, 1][f.phase % 4]!;
  line(g, x, y, x - 4, y + 1 + stroke, k); // a paddle sweeping back
  line(g, x + 1, y, x - 3, y + 2 + stroke, k);
  line(g, x + 1, y + 1, x - 2, y + 2 + stroke, k);
  const back = Math.round(f.sx - f.rx + 1) + dx;
  line(g, back, y, back - 2, y + 2 - Math.max(0, f.s), k);
}

/** A tortoise's stumpy legs, two px wide, pale toenails, stepping. */
function feet(g: Grid, f: TurtleFrame, k: 'h' | 's', dx: number): void {
  const top = Math.round(f.sy + f.ry * 0.5);
  for (const [x, step] of [
    [Math.round(f.sx - f.rx + 2) + dx, f.s],
    [Math.round(f.sx + f.rx - 3) + dx, -f.s],
  ] as const) {
    const foot = f.ground - (step > 0 ? 1 : 0);
    rect(g, x + step, top, x + step + 1, foot, k);
  }
}

function head(g: Grid, f: TurtleFrame, look: TurtleLook): void {
  const { hx, hy, r } = f;
  const neckFrom = Math.round(f.sx + f.rx - 1);
  rect(g, neckFrom, hy, hx - 1, Math.round(hy + r * 0.6), 'h'); // the neck
  ellipse(g, hx, hy, r, r * 0.9, 'h');
  for (const mark of look.face ?? []) mark(g, f);
  set(g, Math.round(hx + r - 1), Math.round(hy + 1), 'o'); // a smile
  cuteEye(g, Math.round(hx - 0.5), Math.round(hy - 1));
  blush(g, Math.round(hx - 1.5), Math.round(hy + 1));
}
