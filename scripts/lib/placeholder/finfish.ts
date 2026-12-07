// Fish, cute and swimming, facing right: a round body bobbing as the tail
// beats, a big eye with a glint (face.ts) and a pink blush, a little mouth,
// and each look's own shape, fins, tail and marks (finfishLooks.ts): a
// clownfish's white bands, a lionfish's spines, a goldfish's flowing fan, a
// swordfish's sword, an anglerfish's glowing lure... On land (walk, in a
// bubble) they keep swimming.
// Slots: scales (base), the darker back, far fins and dark marks (shadow),
// the pale belly and pale marks (highlight), the species' colour mark or the
// blush (accent), the glint (eye); black marks are outline-dark.
import { drawFins, drawTail } from './finfishFins.ts';
import { FINFISH_LOOKS, type FinFrame, type FinLook, type FinLookName } from './finfishLooks.ts';
import { ellipseOver } from './critterParts.ts';
import { blush, cuteEye } from './face.ts';
import { ellipse, rect, set, swing, type Grid, type Pose } from './grid.ts';
import { drawMouth } from './finfishMouths.ts';

export interface FinfishSpec {
  readonly plan: 'finfish';
  readonly look: FinLookName;
}

/** The snout reaches x 22, leaving the frame's edge for the outline. */
const TIP = 21;
/** The body's middle row, before the bob. */
const MID = 12;

export function drawFinfish(g: Grid, pose: Pose, spec: FinfishSpec): void {
  const look: FinLook = FINFISH_LOOKS[spec.look];
  const f = frameFor(look, pose.phase);
  drawTail(g, f, look);
  drawFins(g, f, look, 'behind');
  (look.shape ?? oval)(g, f, look);
  for (const mark of look.marks ?? []) mark(g, f);
  drawFins(g, f, look, 'front');
  drawMouth(g, f, look);
  drawFace(g, f, look);
  for (const mark of look.top ?? []) mark(g, f);
}

function frameFor(look: FinLook, phase: number): FinFrame {
  const [rx, ry] = look.body;
  const tip = TIP - (look.bill ?? 0);
  return {
    phase,
    wag: swing(phase),
    cx: tip - rx,
    cy: MID + (phase % 2) + (look.lift ?? 0),
    rx,
    ry,
    tip,
  };
}

/** The usual body: an oval, its back darker, its belly pale. */
function oval(g: Grid, f: FinFrame, look: FinLook): void {
  const { cx, cy, rx, ry } = f;
  ellipse(g, cx, cy, rx, ry, 'b');
  if (look.back !== false) ellipseOver(g, cx - 0.5, cy - ry, rx - 0.5, ry * 0.45, ['b'], 's');
  if (look.belly !== false) ellipseOver(g, cx + 0.5, cy + ry * 0.75, rx - 1, ry * 0.4, ['b'], 'h');
}

function drawFace(g: Grid, f: FinFrame, look: FinLook): void {
  const ex = Math.round(f.tip - 3 - (look.eyeBack ?? 0));
  const ey = Math.round(f.cy - 1 - (look.eyeUp ?? 0));
  if (look.eyeRing) rect(g, ex - 1, ey - 1, ex + 2, ey + 2, look.eyeRing);
  if (look.eye === 'tiny') {
    set(g, ex + 1, ey + 1, 'o');
    set(g, ex + 1, ey, 'e');
  } else cuteEye(g, ex, ey);
  if (look.blush !== false) blush(g, ex - 1, ey + 2);
}
