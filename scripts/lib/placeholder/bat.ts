// Bats, cute, facing right: a furry little body, a big round head with the
// cute face (face.ts), and membrane wings with dark finger bones and a
// scalloped trailing edge that beat up and down in flight (the flap tag),
// folded like a cloak on the ground (walk). Each look's ears, snout and
// marks (batLooks.ts): a flying fox's fox face and golden mantle, a vampire
// bat's leaf nose and fangs, a little brown bat's big ears...
// Slots: fur (base), the wings (shadow), the mantle and pale marks
// (highlight), nose and blush (accent), the glint (eye); finger bones are
// outline-dark.
import { PLACEHOLDER_ART } from '../../../src/config/placeholderArt.ts';
import { BAT_LOOKS, type BatFrame, type BatLook, type BatLookName } from './batLooks.ts';
import { blush, cuteEye } from './face.ts';
import { ellipse, line, set, type Grid, type Key, type Pose } from './grid.ts';

export interface BatSpec {
  readonly plan: 'bat';
  readonly look: BatLookName;
}

/** The wings' angle (degrees: 0 forward, -90 straight up) through a beat. */
const BEAT = [-115, -85, -55, -85];

export function drawBat(g: Grid, pose: Pose, spec: BatSpec): void {
  const look: BatLook = BAT_LOOKS[spec.look];
  const flying = pose.mode === 'flap';
  const by = (flying ? 14 : PLACEHOLDER_ART.groundY - 2) - (pose.phase % 2); // a bob each beat or shuffle
  const f: BatFrame = { phase: pose.phase, bx: 11, by, hx: 15, hy: by - 2, r: look.head };
  if (flying) wing(g, f, BEAT[pose.phase % 4]! - 35, look.span - 1); // the far wing, behind
  ellipse(g, f.bx, by, 3, 2, 'b'); // the body
  if (flying) wing(g, f, BEAT[pose.phase % 4]!, look.span);
  else {
    ellipse(g, f.bx - 0.5, by - 0.5, 3, 2.5, 's'); // wings folded like a cloak
    for (const x of [f.bx - 2 + (pose.phase % 2), f.bx + 1]) set(g, x, by + 2, 's'); // feet, shuffling
  }
  for (const mark of look.marks ?? []) mark(g, f);
  head(g, f, look);
}

/**
 * A wing from the shoulder pointing at `angle`: membrane fanned between the
 * fingertip and a trailing point behind, its trailing edge scalloped in two
 * notches, its finger bones showing.
 */
function wing(g: Grid, f: BatFrame, angle: number, span: number): void {
  const s: Pt = [f.bx - 1, f.by - 1];
  const at = (a: number, len: number): Pt => {
    const rad = (a * Math.PI) / 180;
    return [s[0] + Math.cos(rad) * len, s[1] + Math.sin(rad) * len];
  };
  const tip = at(angle, span);
  const back = at(angle - 70, span * 0.55);
  // The trailing edge from the tip to the back point, pulled in at two notches.
  const edge = [
    tip,
    at(angle - 20, span * 0.7),
    at(angle - 30, span * 0.85),
    at(angle - 45, span * 0.6),
    back,
  ];
  for (let i = 1; i < edge.length; i++) triangle(g, s, edge[i - 1]!, edge[i]!, 's');
  for (const p of [tip, edge[2]!, back])
    line(g, s[0], s[1], Math.round(p[0]), Math.round(p[1]), 'b'); // finger bones
}

type Pt = readonly [number, number];

/** A filled triangle. */
function triangle(g: Grid, a: Pt, b: Pt, c: Pt, k: Key): void {
  const side = (p: Pt, q: Pt, x: number, y: number) =>
    (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]);
  for (
    let y = Math.floor(Math.min(a[1], b[1], c[1]));
    y <= Math.ceil(Math.max(a[1], b[1], c[1]));
    y++
  )
    for (
      let x = Math.floor(Math.min(a[0], b[0], c[0]));
      x <= Math.ceil(Math.max(a[0], b[0], c[0]));
      x++
    ) {
      const [d1, d2, d3] = [side(a, b, x, y), side(b, c, x, y), side(c, a, x, y)];
      const neg = d1 < 0 || d2 < 0 || d3 < 0;
      const pos = d1 > 0 || d2 > 0 || d3 > 0;
      if (!(neg && pos)) set(g, x, y, k);
    }
}

function head(g: Grid, f: BatFrame, look: BatLook): void {
  const { hx, hy, r } = f;
  look.ears(g, f);
  ellipse(g, hx, hy, r, r * 0.9, 'b');
  if (look.snout > 0) ellipse(g, hx + r + look.snout * 0.5 - 0.5, hy + 0.5, look.snout, 1, 'b');
  for (const mark of look.face ?? []) mark(g, f);
  set(g, Math.round(hx + r + look.snout - 0.5), Math.round(hy), 'a'); // nose
  cuteEye(g, hx, hy - 1);
  blush(g, hx - 1, hy + 1);
}
