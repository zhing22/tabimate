// Insects, spiders and scorpions, cute, facing right: a head, thorax and
// abdomen in a row (the abdomen behind), legs stepping in turn (a spider's
// arching high), antennae, the cute face (face.ts) with a smile, and wings
// that buzz in flight or fold over the back (insectWings.ts). Each look's
// segments, legs, wings and marks (insectLooks.ts): a bee's stripes, a
// ladybird's spots, a stag beetle's jaws, a black widow's hourglass, a
// scorpion's claws and curled tail...
// Slots: the body (base), legs and dark marks (shadow), wings and pale
// marks (highlight), the species' colour mark or blush (accent), the glint
// (eye); black marks are outline-dark.
import { PLACEHOLDER_ART } from '../../../src/config/placeholderArt.ts';
import { blush, cuteEye } from './face.ts';
import { ellipse, line, set, swing, type Grid, type Key, type Pose } from './grid.ts';
import { drawWings } from './insectWings.ts';
import {
  INSECT_LOOKS,
  type InsectFrame,
  type InsectLook,
  type InsectLookName,
} from './insectLooks.ts';

export interface InsectSpec {
  readonly plan: 'insect';
  readonly look: InsectLookName;
}

const FLY_Y = 12;

export function drawInsect(g: Grid, pose: Pose, spec: InsectSpec): void {
  const look: InsectLook = INSECT_LOOKS[spec.look];
  const f = frameFor(look, pose);
  drawWings(g, f, look, 'behind');
  legs(g, f, look, 's', 1, -f.s);
  ellipse(
    g,
    f.ax,
    f.by + (look.drop ?? 0),
    look.abdomen[0],
    look.abdomen[1],
    look.abdomenKey ?? 'b',
  );
  ellipse(g, f.tx, f.by, look.thorax[0], look.thorax[1], look.thoraxKey ?? 'b');
  drawWings(g, f, look, 'over');
  legs(g, f, look, look.legKey ?? 's', 0, f.s);
  for (const mark of look.marks ?? []) mark(g, f);
  head(g, f, look);
  for (const mark of look.top ?? []) mark(g, f);
}

function frameFor(look: InsectLook, pose: Pose): InsectFrame {
  const ground = PLACEHOLDER_ART.groundY;
  const flying = pose.mode === 'flap';
  const [trx, try_] = look.thorax;
  const r = look.head;
  const hx = 21 - r - (look.reach ?? 0);
  const tx = Math.round(hx - r - trx + 1.5 - (look.neck ?? 0) * 0.5);
  const ax = Math.round(tx - trx - look.abdomen[0] + 1.5 - (look.waist ?? 0));
  const by = (flying ? FLY_Y : ground - look.legLen - try_) - (pose.phase % 2);
  const hy = Math.round(by - (look.neck ?? 0) - (look.headUp ?? 0));
  return { ground, phase: pose.phase, flying, s: swing(pose.phase), ax, tx, by, hx, hy, r };
}

/**
 * The legs on one side, from the thorax to the ground in a walking tripod,
 * an insect's straight out and down; dangling short in flight. A spider's
 * arch high over its body and splay wide, near side only, so they read.
 */
function legs(g: Grid, f: InsectFrame, look: InsectLook, k: Key, dx: number, step: number): void {
  const arch = look.legStyle === 'arch';
  if (arch && dx) return;
  const n = look.legs / 2;
  const [trx, try_] = look.thorax;
  const top = Math.round(f.by + try_ * 0.5);
  for (let i = 0; i < n; i++) {
    const spread = i - (n - 1) / 2; // back to front
    const x = Math.round(f.tx + spread * Math.min(1.5, trx * 0.6)) + dx;
    if (f.flying) {
      line(g, x, top, x + Math.round(spread) - 1, top + 3, k);
      continue;
    }
    const sw = i % 2 ? step : -step;
    const foot: [number, number] = [
      Math.round(f.tx + spread * (arch ? 5.5 : 2.5)) + dx + sw,
      f.ground - (sw > 0 ? 1 : 0),
    ];
    if (arch) {
      const knee: [number, number] = [Math.round(f.tx + spread * 4), top - 6];
      line(g, x, top, knee[0], knee[1], k);
      line(g, knee[0], knee[1], foot[0], foot[1], k);
    } else line(g, x, top, foot[0], foot[1], k);
  }
}

function head(g: Grid, f: InsectFrame, look: InsectLook): void {
  const { hx, hy, r } = f;
  if (look.neck)
    line(g, Math.round(f.tx + 1), f.by, Math.round(hx - 1), hy + 1, look.thoraxKey ?? 'b');
  antennae(g, f, look);
  ellipse(g, hx, hy, r, r * 0.9, look.headKey ?? 'b');
  for (const mark of look.face ?? []) mark(g, f);
  cuteEye(g, Math.round(hx), Math.round(hy - 1));
  if (look.blush !== false) blush(g, Math.round(hx - 1), Math.round(hy + 1));
  set(g, Math.round(hx + r - 1), Math.round(hy + 1), 'o'); // a smile
}

/** Antennae from the top of the head, curving forward. */
function antennae(g: Grid, { hx, hy, r }: InsectFrame, look: InsectLook): void {
  const len = { long: 4, short: 2, elbow: 3, none: 0 }[look.antennae ?? 'long'];
  if (!len) return;
  const [x, y] = [Math.round(hx), Math.round(hy - r * 0.8)];
  for (const dx of [-1, 1]) {
    const bend: [number, number] =
      look.antennae === 'elbow' ? [x + dx - 1, y - len] : [x + dx, y - len + 1];
    line(g, x + dx, y, bend[0], bend[1], 's');
    line(g, bend[0], bend[1], bend[0] + 2, bend[1] - (look.antennae === 'elbow' ? 0 : 1), 's');
  }
}
