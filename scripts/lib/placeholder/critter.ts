// Small mammals, cute and facing right: a slim body on short legs that
// scurry, a big round head with the cute face (face.ts), a pink nose, and
// each look's own ears, tail and coat (critterLooks.ts, critterParts.ts,
// critterCoats.ts): a mouse's big pink ears and thin tail, a squirrel's
// plume, a hedgehog's spines, a pangolin's scales, a raccoon's mask...
// Meerkats and marmots sit up on their hind legs.
// Slots: fur (base), far legs and markings (shadow), belly, muzzle and pale
// marks (highlight), ear insides, nose and blush (accent), the eye's glint
// (eye); dark marks are outline-dark.
import { PLACEHOLDER_ART } from '../../../src/config/placeholderArt.ts';
import { drawCoat, drawCoatOverHead } from './critterCoats.ts';
import { CRITTER_LOOKS, type CritterLook, type CritterLookName } from './critterLooks.ts';
import { drawEars, ellipseOver, type Frame } from './critterParts.ts';
import { drawTail } from './critterTails.ts';
import { blush, cuteEye } from './face.ts';
import { ellipse, line, rect, set, swing, type Grid, type Pose } from './grid.ts';

export interface CritterSpec {
  readonly plan: 'critter';
  readonly look: CritterLookName;
}

export function drawCritter(g: Grid, pose: Pose, spec: CritterSpec): void {
  const look = CRITTER_LOOKS[spec.look];
  const f = look.upright ? uprightFrame(look, pose.phase) : scurryFrame(look, pose.phase);
  drawTail(g, f, look);
  if (look.upright) uprightBody(g, f, look);
  else scurryBody(g, f, look);
  drawCoat(g, f, look);
  drawHead(g, f, look);
  drawCoatOverHead(g, f, look);
}

/** Where everything goes, for a body on four legs: the head at the front, the snout to x 22. */
function scurryFrame(look: CritterLook, phase: number): Frame {
  const ground = PLACEHOLDER_ART.groundY;
  const [rx, ry] = look.body;
  const lift = phase % 2; // a little bounce each step
  const tip = 21; // the snout reaches x 22, leaving the edge for the outline
  const hx = tip - look.snout - look.head;
  const bx = Math.round(hx - look.head - rx + 2.5);
  const by = ground - look.legs - ry - lift;
  // The head sits high at the front, rising over the back: a big round head
  // reads as cute. Under a domed back it is held low instead.
  const hy = Math.round(look.headLow ? by + 0.5 : by - ry + 0.5);
  return { ground, phase, bx, by, rx, ry, hx, hy, tip };
}

/** Sitting up: the body upright, the head on top. */
function uprightFrame(look: CritterLook, phase: number): Frame {
  const ground = PLACEHOLDER_ART.groundY;
  const [rx, ry] = look.body;
  const lift = phase % 2;
  const bx = 11;
  const by = ground - look.legs - ry - lift;
  const hx = bx + 1;
  const hy = Math.round(by - ry - look.head + 2);
  return { ground, phase, bx, by, rx, ry, hx, hy, tip: hx + look.head + look.snout };
}

function scurryBody(g: Grid, f: Frame, look: CritterLook): void {
  const { bx, by, rx, ry, ground, phase } = f;
  const top = Math.round(by + ry - 1);
  const sw = swing(phase);
  const hind = Math.round(bx - rx + 2);
  const front = Math.round(bx + rx - 1.5);
  line(g, hind + 1, top, hind + 1 - sw, ground, 's'); // far legs
  line(g, front + 1, top, front + 1 + sw, ground, 's');
  ellipse(g, bx, by, rx, ry, 'b');
  if (look.belly !== false) ellipseOver(g, bx + 1, by + ry * 0.6, rx - 1.5, ry * 0.5, ['b'], 'h');
  const leg = look.legKey ?? 'b';
  line(g, hind, top, hind + sw, ground, leg); // near legs
  line(g, front, top, front - sw, ground, leg);
}

function uprightBody(g: Grid, f: Frame, look: CritterLook): void {
  const { bx, by, rx, ry, ground, phase } = f;
  rect(g, bx - 2, ground, bx, ground, 's'); // far foot, a step back
  ellipse(g, bx, by, rx, ry, 'b');
  if (look.belly !== false) ellipseOver(g, bx + 1, by + 0.5, rx - 1, ry - 1.5, ['b'], 'h');
  rect(g, bx - 1, Math.round(by + ry), bx, ground, 'b'); // haunch
  rect(g, bx, ground, bx + 2, ground, 'b'); // near foot
  const paw = Math.round(by - ry + 2) + (phase % 2); // paws held up at the chest
  set(g, bx + rx, paw, 'b');
  set(g, bx + rx, paw + 1, 'b');
}

function drawHead(g: Grid, f: Frame, look: CritterLook): void {
  const { hx, hy, tip } = f;
  const r = look.head;
  drawEars(g, f, look);
  // A shadow crescent behind and under the head sets it apart from the body.
  ellipse(g, hx - 0.5, hy + 0.5, r, r * 0.9, 's');
  ellipse(g, hx, hy, r, r * 0.9, 'b');
  if (look.snout > 0) ellipse(g, tip - look.snout + 0.5, hy + 1, look.snout, 1, 'b');
  if (look.coat !== 'badger' && look.coat !== 'mask') set(g, tip - 1, hy + 2, 'h'); // pale chin
  set(g, tip, hy + 1, 'a'); // nose
  if (look.teeth) rect(g, tip - 1, hy + 2, tip - 1, hy + 3, 'h');
  drawEye(g, hx, hy - 1, look.eye ?? 'cute');
  blush(g, hx - 1, hy + 1);
}

function drawEye(g: Grid, x: number, y: number, kind: NonNullable<CritterLook['eye']>): void {
  if (kind === 'tiny') {
    set(g, x + 1, y + 1, 'o'); // a tiny dark eye with a tiny glint
    set(g, x + 1, y, 'e');
    return;
  }
  if (kind === 'big') rect(g, x, y - 1, x + 1, y + 1, 'o');
  cuteEye(g, x, y);
}
