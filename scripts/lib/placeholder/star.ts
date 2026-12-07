// Starfish, and soft round blobs, cute, standing up and facing us: a disc
// with two big eyes (the near one with the glint, face.ts; the other's
// glint pale), a blush on each cheek and a smile, and arms all round that
// rock from side to side as it walks on them. Each look's arms and marks
// (starLooks.ts): a crown-of-thorns' many spiny arms, a sea star's five; a
// blob has none, it squashes and stretches instead.
// Slots: the body (base), bumps and dark marks (shadow), the far eye's
// glint and pale marks (highlight), spine tips and blush (accent), the
// glint (eye).
import { PLACEHOLDER_ART } from '../../../src/config/placeholderArt.ts';
import { blush, cuteEye } from './face.ts';
import { ellipse, rect, set, type Grid, type Pose } from './grid.ts';
import { STAR_LOOKS, type StarFrame, type StarLook, type StarLookName } from './starLooks.ts';

export interface StarSpec {
  readonly plan: 'star';
  readonly look: StarLookName;
}

/** How far it rocks (degrees) through a step. */
const ROCK = [0, 8, 0, -8];

export function drawStar(g: Grid, pose: Pose, spec: StarSpec): void {
  const look: StarLook = STAR_LOOKS[spec.look];
  const ground = PLACEHOLDER_ART.groundY;
  const squash = look.arms ? 0 : pose.phase % 2;
  const [rx, ry] = [look.disc[0] + squash * 0.5, look.disc[1] - squash * 0.5];
  const cy = look.arms ? ground - look.armLen - 1 : ground - ry;
  const f: StarFrame = { phase: pose.phase, cx: 11, cy, rx, ry, rock: ROCK[pose.phase % 4]! };
  for (let i = 0; i < look.arms; i++) arm(g, f, look, -90 + (360 / look.arms) * i + f.rock);
  ellipse(g, f.cx, f.cy, rx, ry, 'b');
  for (const mark of look.marks ?? []) mark(g, f);
  face(g, f);
}

/** One arm, thick at the disc and tapering to its tip. */
function arm(g: Grid, f: StarFrame, look: StarLook, angle: number): void {
  const rad = (angle * Math.PI) / 180;
  const [c, s] = [Math.cos(rad), Math.sin(rad)];
  for (let t = 0; t <= look.armLen; t += 0.5) {
    const w = look.armWidth * (1 - t / (look.armLen + 1));
    ellipse(g, f.cx + c * t, f.cy + s * t, w, w, 'b');
  }
  if (look.spines)
    set(g, Math.round(f.cx + c * (look.armLen + 1)), Math.round(f.cy + s * (look.armLen + 1)), 'a');
}

function face(g: Grid, { cx, cy }: StarFrame): void {
  const [x, y] = [Math.round(cx), Math.round(cy - 1)];
  rect(g, x - 3, y, x - 2, y + 1, 'o'); // the far eye...
  set(g, x - 2, y, 'h'); // ...its glint
  cuteEye(g, x + 1, y);
  blush(g, x - 4, y + 2);
  blush(g, x + 2, y + 2);
  rect(g, x - 1, y + 3, x, y + 3, 'o'); // a smile
}
