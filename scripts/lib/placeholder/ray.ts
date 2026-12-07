// Rays, cute, swimming right, seen from above at a slant: a wide flat disc
// whose wing tips rise and fall as they glide, a pale rim of belly showing
// below, a long whip of a tail, the cute face (face.ts) and a smile at the
// front. Each look's disc, wings and marks (rayLooks.ts): a manta's horn-like
// head fins and white shoulders, an eagle ray's white spots and duck snout,
// a stingray's barbed tail.
// Slots: the back (base), dark marks (shadow), the belly and pale marks
// (highlight), blush (accent), the glint (eye).
import { blush, cuteEye } from './face.ts';
import { ellipse, line, set, type Grid, type Pose } from './grid.ts';
import { RAY_LOOKS, type RayFrame, type RayLook, type RayLookName } from './rayLooks.ts';

export interface RaySpec {
  readonly plan: 'ray';
  readonly look: RayLookName;
}

/** How the wing tips rise and fall through a beat. */
const BEAT = [-2, -1, 1, 0];

export function drawRay(g: Grid, pose: Pose, spec: RaySpec): void {
  const look: RayLook = RAY_LOOKS[spec.look];
  const [rx, ry] = look.disc;
  const f: RayFrame = {
    phase: pose.phase,
    cx: 21 - rx - (look.snout ?? 0),
    cy: 12,
    rx,
    ry,
    beat: BEAT[pose.phase % 4]!,
  };
  tail(g, f, look);
  const reach = look.wings;
  wingTip(g, f, -(ry + reach) + f.beat); // the far wing
  ellipse(g, f.cx, f.cy, rx, ry, 'b');
  wingTip(g, f, ry + reach + f.beat); // the near wing
  for (let x = Math.round(f.cx - rx + 1); x <= f.cx + rx - 1; x++)
    set(g, x, Math.round(f.cy + ry), 'h'); // the belly's rim
  for (const mark of look.marks ?? []) mark(g, f);
  const [ex, ey] = [Math.round(f.cx + rx - 3), Math.round(f.cy - 1)];
  cuteEye(g, ex, ey);
  blush(g, ex - 1, ey + 2);
  set(g, Math.round(f.cx + rx - 1), Math.round(f.cy + 1), 'o'); // a smile
}

/** A wing tip: a point reaching out from the disc's middle, `dy` above (-) or below it. */
function wingTip(g: Grid, f: RayFrame, dy: number): void {
  const tip: [number, number] = [Math.round(f.cx - 2), Math.round(f.cy + dy)];
  for (let x = Math.round(f.cx - f.rx + 1); x <= f.cx + f.rx - 2; x++)
    line(g, x, Math.round(f.cy), tip[0], tip[1], 'b');
}

function tail(g: Grid, f: RayFrame, look: RayLook): void {
  const x0 = Math.round(f.cx - f.rx);
  const end = Math.max(1, x0 - look.tail);
  line(g, x0, Math.round(f.cy), end, Math.round(f.cy + (f.phase % 2 ? 1 : 0)), 's');
  if (look.barb) set(g, x0 - 2, Math.round(f.cy) - 1, 'h');
}
