// Koalas, cute and ambling, facing right: a chunky round body on stubby
// legs, a white chest, a big round head with two huge round ears full of
// white fluff, the cute eye and blush, and the koala's big dark nose.
// Slots: fur (base), far legs, far ear and the shadow under the head
// (shadow), chest and ear fluff (highlight), blush (accent), the glint (eye);
// the eye and nose are outline-dark.
import { PLACEHOLDER_ART } from '../../../src/config/placeholderArt.ts';
import { blush, cuteEye } from './face.ts';
import { ellipse, rect, swing, type Grid, type Pose } from './grid.ts';

export interface KoalaSpec {
  readonly plan: 'koala';
}

export function drawKoala(g: Grid, pose: Pose): void {
  const ground = PLACEHOLDER_ART.groundY;
  const bob = pose.phase % 2; // a little bounce each step
  const sw = swing(pose.phase);
  legs(g, ground, sw, 's', [7, 12]); // far legs, a step behind
  ellipse(g, 9, 16 - bob, 5.5, 4, 'b'); // body
  legs(g, ground, -sw, 'b', [5, 13]); // near legs
  ellipse(g, 13.5, 15 - bob, 1.5, 2.5, 'h'); // white chest
  head(g, 16, 9 - bob);
}

/** Two stubby legs, two pixels wide, from the belly to the ground, swinging. */
function legs(g: Grid, ground: number, sw: number, k: 's' | 'b', at: readonly number[]): void {
  at.forEach((x, i) => {
    const step = i === 0 ? sw : -sw;
    rect(g, x + step, ground - 2, x + 1 + step, ground, k);
  });
}

function head(g: Grid, hx: number, hy: number): void {
  ellipse(g, hx + 3.5, hy - 4, 2, 2, 's'); // far ear, peeking out in front
  ellipse(g, hx + 4, hy - 3.5, 0.8, 0.8, 'h');
  ellipse(g, hx - 0.5, hy + 0.5, 4.2, 3.8, 's'); // a shadow under the head sets it off
  ellipse(g, hx, hy, 4.2, 3.8, 'b');
  ellipse(g, hx - 4, hy - 3.5, 2.5, 2.5, 'b'); // near ear, big and round
  ellipse(g, hx - 4.5, hy - 3, 1.3, 1.3, 'h'); // its white fluff
  rect(g, hx + 3, hy, hx + 4, hy + 2, 'o'); // the big dark nose
  cuteEye(g, hx, hy - 1);
  blush(g, hx - 2, hy + 1);
}
