// Snakes, cute and slithering, facing right: a body waving along the ground
// from the tail tip, the neck rising to a big round head with the cute face
// (face.ts) and a smile, a forked tongue flicking out, and each look's own
// thickness, pattern and marks (snakeLooks.ts): a cobra's hood, a python's
// net, a rattlesnake's diamonds and rattle, a grass snake's yellow collar...
// Slots: scales (base), the pattern's dark marks (shadow), the belly and pale
// marks (highlight), the tongue and blush (accent), the glint (eye); black
// marks are outline-dark.
import { PLACEHOLDER_ART } from '../../../src/config/placeholderArt.ts';
import { blush, cuteEye } from './face.ts';
import { ellipse, rect, set, type Grid, type Pose } from './grid.ts';
import { SNAKE_LOOKS, type SnakeFrame, type SnakeLook, type SnakeLookName } from './snakeLooks.ts';

export interface SnakeSpec {
  readonly plan: 'snake';
  readonly look: SnakeLookName;
}

/** The snout's x: the tongue flicks out to x 22, leaving the edge for the outline. */
const TIP = 20;
/** Where the tail tip lies. */
const TAIL_X = 2;

export function drawSnake(g: Grid, pose: Pose, spec: SnakeSpec): void {
  const look: SnakeLook = SNAKE_LOOKS[spec.look];
  const ground = PLACEHOLDER_ART.groundY;
  const t = look.thick;
  const hx = TIP - look.head;
  const hy = ground - t - look.rise - (pose.phase % 2);
  const neck = Math.round(hx - look.head + 1);
  const f: SnakeFrame = { ground, phase: pose.phase, t, hx, hy, r: look.head, tip: TIP, neck };
  body(g, f, look);
  rect(g, neck, hy, neck + Math.min(t, 2) - 1, ground - t + 1, 'b'); // the neck, rising
  for (const mark of look.marks ?? []) mark(g, f);
  ellipse(g, hx - 1, hy + 1, look.head, look.head * 0.8, 's'); // a shadow under the head sets it off
  ellipse(g, hx, hy, look.head, look.head * 0.8, 'b');
  for (const mark of look.face ?? []) mark(g, f);
  set(g, TIP - 1, Math.round(hy + 1), 'o'); // a smile
  cuteEye(g, Math.round(hx), Math.round(hy - 1));
  if (look.blush !== false) blush(g, Math.round(hx - 1), Math.round(hy + 1));
  if (pose.phase % 2 === 0) tongue(g, Math.round(hy + 1));
}

/** The body waving along the ground, thinner towards the tail, its pattern and pale belly. */
function body(g: Grid, f: SnakeFrame, look: SnakeLook): void {
  for (let x = TAIL_X; x <= f.neck; x++) {
    const u = x - TAIL_X;
    const lift = Math.round(look.wave * (1 + Math.sin((x + f.phase * 2) / 2.2)));
    const t = Math.min(f.t, 1 + Math.floor(u / 2)); // the tail tapers
    const top = f.ground - t + 1 - lift;
    for (let v = 0; v < t; v++) {
      const k = look.pattern?.(u, v, t) ?? (v === t - 1 && t > 1 ? 'h' : 'b');
      set(g, x, top + v, k);
    }
  }
}

/** The forked tongue. */
function tongue(g: Grid, y: number): void {
  set(g, TIP + 1, y, 'a');
  set(g, TIP + 2, y - 1, 'a');
  set(g, TIP + 2, y + 1, 'a');
}
