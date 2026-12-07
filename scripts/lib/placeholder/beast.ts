// Bigger mammals, cute and walking, facing right: a body on four legs (or,
// for sea lions and walruses, propped on front flippers), a neck as long as
// the look wants, a big round head with the cute face (face.ts), a muzzle and
// nose, and each look's own ears, tail and marks (beastLooks.ts): a lynx's
// black tufts, a serval's spots and huge ears, a bison's hump, a llama's
// banana ears, an okapi's striped legs, an anteater's long snout...
// Slots: fur (base), far legs and dark marks (shadow), belly, muzzle and pale
// marks (highlight), ear insides, pink noses and blush (accent), the eye's
// glint (eye); black marks are outline-dark.
import { PLACEHOLDER_ART } from '../../../src/config/placeholderArt.ts';
import { drawBeastEars } from './beastEars.ts';
import { BEAST_LOOKS, type BeastFrame, type BeastLook, type BeastLookName } from './beastLooks.ts';
import { STANCES } from './beastStances.ts';
import { drawBeastTail } from './beastTails.ts';
import { ellipseOver } from './critterParts.ts';
import { blush, cuteEye } from './face.ts';
import { ellipse, set, swing, type Grid, type Pose } from './grid.ts';

export interface BeastSpec {
  readonly plan: 'beast';
  readonly look: BeastLookName;
}

/** The snout reaches x 22, leaving the frame's edge for the outline. */
const TIP = 21;

export function drawBeast(g: Grid, pose: Pose, spec: BeastSpec): void {
  const look: BeastLook = BEAST_LOOKS[spec.look];
  const f = frameFor(look, pose.phase);
  drawBeastTail(g, f, look);
  STANCES[look.stance ?? 'four'](g, f, look);
  if (look.belly !== false)
    ellipseOver(g, f.bx + 1, f.by + f.ry * 0.6, f.rx - 1.5, f.ry * 0.45, ['b'], 'h');
  for (const mark of look.marks ?? []) mark(g, f);
  neck(g, f, look);
  drawHead(g, f, look);
  for (const mark of look.top ?? []) mark(g, f);
}

/** Where everything goes: the head at the front, the body behind and below it. */
function frameFor(look: BeastLook, phase: number): BeastFrame {
  const ground = PLACEHOLDER_ART.groundY;
  const [rx, ry] = look.body;
  const bob = phase % 2; // a little bounce each step
  const [gap, drop] = look.headShift ?? [0, 0];
  const neck = look.neck ?? 0;
  const hx = TIP - look.snout - look.head;
  const by = ground - look.legs - ry - bob;
  // The head rises a little over the back (a big round head reads as cute),
  // or sits forward and low (gap, drop) for the heavy grazers.
  const bx = Math.round(hx - look.head - rx + 2 - neck * 0.5 - gap);
  const hy = Math.round(by - ry - neck - 0.5 + drop);
  return { ground, phase, s: swing(phase), bx, by, rx, ry, hx, hy, r: look.head, tip: TIP };
}

/** A thick neck from the shoulders up to the head. */
function neck(g: Grid, f: BeastFrame, look: BeastLook): void {
  const n = look.neck ?? 0;
  if (n <= 1) return;
  const [x0, y0] = [f.bx + f.rx - 2, f.by - f.ry + 2];
  const [x1, y1] = [f.hx - 1, f.hy + 1];
  const w = look.neckWidth ?? 1.5;
  for (let t = 0; t <= 1; t += 0.1) ellipse(g, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, w, w, 'b');
}

function drawHead(g: Grid, f: BeastFrame, look: BeastLook): void {
  const { hx, hy, r, tip } = f;
  drawBeastEars(g, f, look);
  // A shadow crescent behind and under the head sets it apart from the body.
  ellipse(g, hx - 1, hy + 1, r, r * 0.9, 's');
  ellipse(g, hx, hy, r, r * 0.9, 'b');
  if (look.snout > 0)
    ellipse(g, tip - look.snout + 0.5, hy + 1, look.snout, look.snoutHigh ?? 1, look.muzzle ?? 'h');
  for (const mark of look.face ?? []) mark(g, f);
  set(g, tip, hy + (look.noseY ?? 0), look.nose ?? 'o');
  cuteEye(g, hx, hy - 1);
  if (look.blush !== false) blush(g, hx - 1, hy + 1);
}
