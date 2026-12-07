// Octopuses, squid and nautiluses, cute, facing right: a big round head
// (the mantle) with the cute face (face.ts) and a smile, and arms that curl
// and wave; a squid stands tall with fins on top and two long tentacles; a
// nautilus peeks from its striped coiled shell. Each look's colours, size
// and marks (cephalopodLooks.ts): a blue-ringed octopus's rings, a mimic
// octopus's bands...
// Slots: skin (base), arms' undersides and dark marks (shadow), suckers and
// pale marks (highlight), rings and blush (accent), the glint (eye).
import {
  CEPHALOPOD_LOOKS,
  type CephalopodFrame,
  type CephalopodLook,
  type CephalopodLookName,
} from './cephalopodLooks.ts';
import { blush, cuteEye } from './face.ts';
import { ellipse, line, rect, set, type Grid, type Pose } from './grid.ts';

export interface CephalopodSpec {
  readonly plan: 'cephalopod';
  readonly look: CephalopodLookName;
}

type Body = (g: Grid, f: CephalopodFrame, look: CephalopodLook) => void;

/** An arm from (x, y) hanging and curling at its tip, swaying with the phase. */
function arm(g: Grid, x: number, y: number, len: number, dir: number, phase: number, i: number) {
  for (let d = 0; d < len; d++) {
    const sway = Math.round(Math.sin((d + phase * 2 + i * 2) / 2.5) * 1.2);
    set(g, x + sway + (d === len - 1 ? dir : 0), y + d, 'b');
    if (d < len - 2) set(g, x + sway + 1, y + d, d % 2 ? 'h' : 's'); // suckers
  }
}

const BODIES: Readonly<Record<CephalopodLook['kind'], Body>> = {
  // A round mantle leaning back, four arms curling below it.
  octopus: (g, f, look) => {
    const { cx, cy, phase } = f;
    const [rx, ry] = look.mantle;
    const top = Math.round(cy + ry * 0.6);
    [-3, -1, 1, 3].forEach((dx, i) => arm(g, cx + dx, top, 21 - top, dx < 0 ? -1 : 1, phase, i));
    ellipse(g, cx - 1, cy - 1, rx, ry, 'b'); // the mantle, leaning back
    ellipse(g, cx + 1, cy + ry * 0.5, rx - 0.5, ry * 0.6, 'b'); // the face below it
  },
  // A tall mantle with fins on top, arms and two long clubbed tentacles below.
  squid: (g, f, look) => {
    const { cx, cy, phase } = f;
    const [rx, ry] = look.mantle;
    const bottom = Math.round(cy + ry);
    [-2, 0, 2].forEach((dx, i) => arm(g, cx + dx, bottom, 4, 0, phase, i));
    for (const dx of [-3, 3]) {
      line(g, cx + dx, bottom, cx + dx + Math.sign(dx), 20, 's');
      ellipse(g, cx + dx + Math.sign(dx), 20, 1, 1, 'b'); // the clubs
    }
    ellipse(g, cx, cy, rx, ry, 'b');
    const fin = Math.round(cy - ry);
    for (const dx of [-1, 1]) line(g, cx, fin + 1, cx + dx * (rx + 1.5), fin + 3, 'b'); // the fins
    ellipse(g, cx, cy + ry * 0.6, rx + 0.5, 1.5, 'b'); // the head
  },
  // A coiled shell striped like a tiger, the head and its many tentacles peeking out.
  nautilus: (g, f, look) => {
    const { cx, cy, phase } = f;
    const [r] = look.mantle;
    for (let i = 0; i < 4; i++) arm(g, cx + 3 + i, Math.round(cy + 2), 3 + (i % 2), 1, phase, i);
    ellipse(g, cx + 3, cy + 1, 2.5, 2, 'b'); // the head
    ellipse(g, cx - 1, cy, r, r, 'h'); // the shell
    for (let x = Math.round(cx - r); x <= cx; x += 2) line(g, x, cy - r, x + 1, cy, 's'); // its stripes
    ellipse(g, cx - 1, cy, 1.2, 1.2, 'o'); // the coil's centre
    rect(g, cx - 1, cy - 1, cx - 1, cy - 1, 'h');
  },
};

export function drawCephalopod(g: Grid, pose: Pose, spec: CephalopodSpec): void {
  const look: CephalopodLook = CEPHALOPOD_LOOKS[spec.look];
  const bob = pose.phase % 2;
  const f: CephalopodFrame = { phase: pose.phase, cx: 11, cy: look.y - bob };
  BODIES[look.kind](g, f, look);
  for (const mark of look.marks ?? []) mark(g, f);
  const [ex, ey] = [f.cx + look.eye[0], f.cy + look.eye[1]];
  cuteEye(g, ex, ey);
  if (look.blush !== false) blush(g, ex - 1, ey + 2);
  set(g, ex + 2, ey + 2, 'o'); // a smile
}
