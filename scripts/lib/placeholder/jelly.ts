// Jellyfish, cute, drifting: a domed bell with a scalloped rim that pulses,
// squeezing narrow and tall then wide and flat, the cute face (face.ts) and
// a smile on it, and tentacles and frilly arms waving below. Each look's
// bell, tentacles and marks (jellyLooks.ts): a moon jelly's four pink rings,
// a lion's mane's mass of long tentacles, a box jelly's square bell...
// Slots: the bell (base), tentacles (shadow), arms and pale marks
// (highlight), rings and blush (accent), the glint (eye).
import { blush, cuteEye } from './face.ts';
import { ellipse, rect, set, type Grid, type Key, type Pose } from './grid.ts';
import { JELLY_LOOKS, type JellyFrame, type JellyLook, type JellyLookName } from './jellyLooks.ts';

export interface JellySpec {
  readonly plan: 'jelly';
  readonly look: JellyLookName;
}

/** The bell's squeeze through a pulse: narrower and taller, then wider and flatter. */
const PULSE = [0, -0.5, 0, 0.5];

export function drawJelly(g: Grid, pose: Pose, spec: JellySpec): void {
  const look: JellyLook = JELLY_LOOKS[spec.look];
  const squeeze = PULSE[pose.phase % 4]!;
  const [rx, ry] = [look.bell[0] + squeeze, look.bell[1] - squeeze];
  const f: JellyFrame = { phase: pose.phase, cx: 11, cy: 8 + Math.round(-squeeze * 2), rx, ry };
  const rim = Math.round(f.cy + 1);
  tentacles(g, f, look, rim);
  if (look.square)
    rect(g, Math.round(f.cx - rx), Math.round(f.cy - ry + 1), Math.round(f.cx + rx), rim, 'b');
  ellipse(g, f.cx, f.cy, rx, ry, 'b');
  rect(g, Math.round(f.cx - rx - 1), rim + 1, Math.round(f.cx + rx + 1), rim + 2, '.'); // a flat underside
  for (let x = Math.round(f.cx - rx); x <= f.cx + rx; x += 2) set(g, x, rim + 1, 'b'); // the scalloped rim
  for (const mark of look.marks ?? []) mark(g, f);
  const ex = Math.round(f.cx + 1);
  cuteEye(g, ex, Math.round(f.cy - 1));
  blush(g, ex - 1, Math.round(f.cy + 1));
  set(g, ex + 2, Math.round(f.cy + 1), 'o'); // a smile
}

/** Tentacles hanging from the rim, waving; the frilly arms in the middle. */
function tentacles(g: Grid, f: JellyFrame, look: JellyLook, rim: number): void {
  const wave = (x0: number, len: number, k: Key, i: number) => {
    for (let dy = 1; dy <= len; dy++) {
      const x = x0 + Math.round(Math.sin((dy + f.phase * 2 + i) / 2));
      if (rim + dy < 22) set(g, x, rim + dy, k);
    }
  };
  look.tentacles.forEach((dx, i) => wave(Math.round(f.cx + dx * f.rx), look.length, 's', i));
  for (const dx of [-1, 1]) {
    wave(Math.round(f.cx + dx), look.arms, 'h', dx);
    wave(Math.round(f.cx + dx * 2), look.arms - 2, 'h', dx + 2);
  }
}
