// No legs or fins: octopuses curling their arms, snails gliding on a foot.
// (Snakes and jellyfish have their own plans, snake.ts and jelly.ts.)
import { PLACEHOLDER_ART } from '../../../src/config/placeholderArt.ts';
import { ellipse, line, rect, set, swing, type Grid, type Pose } from './grid.ts';

export interface BlobSpec {
  readonly plan: 'blob';
  readonly kind: 'octopus' | 'snail';
}

export function drawBlob(g: Grid, pose: Pose, spec: BlobSpec): void {
  if (spec.kind === 'octopus') octopus(g, pose.phase);
  else snail(g, pose.phase);
}

function octopus(g: Grid, phase: number): void {
  const ground = PLACEHOLDER_ART.groundY;
  for (let i = 0; i < 4; i++) {
    const x = 7 + 3 * i;
    const curl = swing(phase + i);
    line(g, x + 1, 14, x + curl, ground - 1, 'b');
    set(g, x + curl + (i < 2 ? -1 : 1), ground, 'b');
  }
  ellipse(g, 11, 10, 4, 4.5, 'b');
  set(g, 13, 11, 'e');
}

function snail(g: Grid, phase: number): void {
  const ground = PLACEHOLDER_ART.groundY;
  const stretch = phase % 2;
  rect(g, 5, ground - 1, 17 + stretch, ground, 'b');
  line(g, 16 + stretch, ground - 1, 18 + stretch, ground - 5, 'b');
  ellipse(g, 10, ground - 5, 4, 4, 'a');
  rect(g, 10, ground - 6, 11, ground - 5, 'b');
  set(g, 18 + stretch, ground - 6, 'e');
}
