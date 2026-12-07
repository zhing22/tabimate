// Crabs, cute, scuttling, seen from the front: a wide shell, big pale eyes
// up on stalks with the cute face (face.ts), a blush and a smile on the
// shell, a claw held up and snapping at each side, legs splayed out to the
// side and stepping. Each look's shell, legs, claws and
// marks (crabLooks.ts): a king crab's spikes, a spider crab's long legs, a
// coconut crab's huge claws, a blue crab's blue claws and side spines.
// Slots: the shell (base), legs and far parts (shadow), pale marks and
// spots (highlight), claw tips and blush (accent), the glint (eye).
import { PLACEHOLDER_ART } from '../../../src/config/placeholderArt.ts';
import { CRAB_LOOKS, type CrabFrame, type CrabLook, type CrabLookName } from './crabLooks.ts';
import { blush, cuteEye } from './face.ts';
import { ellipse, line, rect, set, swing, type Grid, type Key, type Pose } from './grid.ts';

export interface CrabSpec {
  readonly plan: 'crab';
  readonly look: CrabLookName;
}

export function drawCrab(g: Grid, pose: Pose, spec: CrabSpec): void {
  const look: CrabLook = CRAB_LOOKS[spec.look];
  const [rx, ry] = look.shell;
  const ground = PLACEHOLDER_ART.groundY;
  const f: CrabFrame = {
    phase: pose.phase,
    s: swing(pose.phase),
    cx: 11,
    cy: ground - look.legs + 1 - ry - (pose.phase % 2),
    rx,
    ry,
    ground,
  };
  legs(g, f, look);
  claw(g, f, look, -1, look.claws ?? 'b');
  ellipse(g, f.cx, f.cy, rx, ry, 'b');
  for (const mark of look.marks ?? []) mark(g, f);
  stalks(g, f);
  claw(g, f, look, 1, look.claws ?? 'b');
  blush(g, Math.round(f.cx + 2), Math.round(f.cy));
  blush(g, Math.round(f.cx - 3), Math.round(f.cy));
  set(g, Math.round(f.cx), Math.round(f.cy + 1), 'o'); // a smile
  set(g, Math.round(f.cx - 1), Math.round(f.cy + 1), 'o');
}

/** Three legs each side, bent at the knee, splayed out to the ground, stepping. */
function legs(g: Grid, f: CrabFrame, look: CrabLook): void {
  const k = look.legKey ?? 's';
  for (const side of [-1, 1] as const)
    for (let i = 0; i < 3; i++) {
      const x0 = Math.round(f.cx + side * (f.rx - 1.5 - i * 1.5));
      const y0 = Math.round(f.cy + f.ry * 0.5);
      const step = (i % 2 ? f.s : -f.s) * side;
      const knee: [number, number] = [x0 + side * (look.reach + 1 - i), y0 - 1];
      const foot = f.ground - (step > 0 ? 1 : 0);
      line(g, x0, y0, knee[0], knee[1], k);
      line(g, knee[0], knee[1], knee[0] + side * 2 + step, foot, k);
    }
}

/** Big pale eyes up on stalks: the near one with the cute eye, the far one looking too. */
function stalks(g: Grid, { cx, cy, ry }: CrabFrame): void {
  const top = Math.round(cy - ry);
  for (const [x, near] of [
    [cx - 3, false],
    [cx + 2, true],
  ] as const) {
    line(g, x, top, x, top - 1, 's');
    ellipse(g, x + 0.5, top - 2.5, 1.2, 1.2, 'h');
    if (near) cuteEye(g, x, top - 3);
    else rect(g, x, top - 3, x + 1, top - 2, 'o');
  }
}

/** A claw on its arm, held up and out at the side (`side` 1 the near one, in front), snapping. */
function claw(g: Grid, f: CrabFrame, look: CrabLook, side: 1 | -1, k: Key): void {
  const big = look.claw * (side > 0 ? 1 : 0.8);
  const [x0, y0] = [Math.round(f.cx + side * (f.rx - 1)), Math.round(f.cy)];
  const [x, y] = [x0 + side * Math.round(big + 2), Math.round(y0 - big - 2)];
  line(g, x0, y0, x, y + Math.round(big), k); // the arm
  ellipse(g, x, y, big, big + 0.5, k); // the pincer
  const open = f.phase % 2 === 0;
  const gap = Math.round(y - big - 0.5);
  set(g, x, gap, open ? '.' : k); // its jaws open and shut
  set(g, x, gap + 1, open ? '.' : k);
  set(g, x + side, gap, look.tips ?? k);
  set(g, x - side, gap, look.tips ?? k);
}
