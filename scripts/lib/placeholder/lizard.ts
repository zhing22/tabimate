// Lizards, cute and scuttling, facing right: a low body on four splayed legs
// stepping in a diagonal gait, a long tail sweeping behind, a big round head
// with the cute face (face.ts) and a little smile, and each look's own tail
// and marks (lizardLooks.ts): an iguana's spiky crest and dewlap, a frilled
// lizard's frill, a chameleon's casque and curled tail, a thorny devil's
// spikes, a gecko's spots...
// Slots: scales (base), far legs and dark marks (shadow), the belly and pale
// marks (highlight), the frill, tongue and blush (accent), the glint (eye);
// black marks are outline-dark.
import { PLACEHOLDER_ART } from '../../../src/config/placeholderArt.ts';
import { ellipseOver } from './critterParts.ts';
import { blush, cuteEye } from './face.ts';
import { ellipse, line, set, swing, type Grid, type Key, type Pose } from './grid.ts';
import { drawLizardTail } from './lizardTails.ts';
import {
  LIZARD_LOOKS,
  type LizardFrame,
  type LizardLook,
  type LizardLookName,
} from './lizardLooks.ts';

export interface LizardSpec {
  readonly plan: 'lizard';
  readonly look: LizardLookName;
}

/** The snout reaches x 22, leaving the frame's edge for the outline. */
const TIP = 21;

export function drawLizard(g: Grid, pose: Pose, spec: LizardSpec): void {
  const look: LizardLook = LIZARD_LOOKS[spec.look];
  const f = frameFor(look, pose.phase);
  drawLizardTail(g, f, look);
  legs(g, f, look, 's', 1, -f.s); // far legs, a step behind
  ellipse(g, f.bx, f.by, f.rx, f.ry, 'b');
  if (look.belly !== false)
    ellipseOver(g, f.bx + 0.5, f.by + f.ry * 0.7, f.rx - 1, f.ry * 0.4, ['b'], 'h'); // pale belly
  legs(g, f, look, look.legKey ?? 'b', 0, f.s);
  for (const mark of look.marks ?? []) mark(g, f);
  head(g, f, look);
  for (const mark of look.top ?? []) mark(g, f);
}

function frameFor(look: LizardLook, phase: number): LizardFrame {
  const ground = PLACEHOLDER_ART.groundY;
  const [rx, ry] = look.body;
  const bob = phase % 2;
  const hx = TIP - look.snout - look.head;
  const by = ground - look.legs - ry - bob;
  const bx = Math.round(hx - look.head - rx + 2);
  const hy = Math.round(by - ry * 0.5 - (look.raise ?? 1));
  return { ground, phase, s: swing(phase), bx, by, rx, ry, hx, hy, r: look.head, tip: TIP };
}

/**
 * A pair of splayed legs (hind and front), elbows out, feet on the ground
 * with a toe forward; the pair steps diagonally: one forward as the other
 * goes back.
 */
function legs(g: Grid, f: LizardFrame, look: LizardLook, k: Key, dx: number, step: number) {
  const top = Math.round(f.by + f.ry - 1);
  for (const [x, sw] of [
    [Math.round(f.bx - f.rx + 2) + dx, step],
    [Math.round(f.bx + f.rx - 2) + dx, -step],
  ] as const) {
    const foot = f.ground - (sw > 0 ? 1 : 0);
    line(g, x, top, x - 1 + sw, foot, k); // thigh, out and down
    line(g, x + 1, top, x + sw, foot, k);
    set(g, x + 1 + sw, foot, look.toes ?? k); // a toe forward
  }
}

function head(g: Grid, f: LizardFrame, look: LizardLook): void {
  const { hx, hy, r, tip } = f;
  ellipse(g, hx - 1, hy + 1, r, r * 0.85, 's'); // a shadow under the head sets it off
  ellipse(g, hx, hy, r, r * 0.85, 'b');
  if (look.snout > 0)
    ellipse(g, tip - look.snout + 0.5, hy + 0.5, look.snout, look.snoutHigh ?? r * 0.55, 'b');
  for (const mark of look.face ?? []) mark(g, f);
  set(g, tip - 1, Math.round(hy + 1), 'o'); // a little smile...
  set(g, tip - 2, Math.round(hy + 1), 'o');
  set(g, tip - 3, Math.round(hy), 'o'); // ...curling up at the corner
  if (look.eye === 'tiny') {
    set(g, hx + 1, hy, 'o'); // a tiny eye, with a tiny glint
    set(g, hx + 1, hy - 1, 'e');
  } else cuteEye(g, hx, hy - 1);
  if (look.blush !== false) blush(g, hx - 1, hy + 1);
}
