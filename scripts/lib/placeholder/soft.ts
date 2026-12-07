// No legs or fins: jellyfish pulsing, octopuses curling their arms, snails
// gliding on a foot. (Snakes have their own plan, snake.ts.)
import { PLACEHOLDER_ART } from '../../../src/config/placeholderArt.ts';
import { ellipse, line, rect, set, swing, type Grid, type Pose } from './grid.ts';

export interface BlobSpec {
  readonly plan: 'blob';
  readonly kind: 'jelly' | 'octopus' | 'snail';
}

export function drawBlob(g: Grid, pose: Pose, spec: BlobSpec): void {
  if (spec.kind === 'jelly') jelly(g, pose.phase);
  else if (spec.kind === 'octopus') octopus(g, pose.phase);
  else snail(g, pose.phase);
}

function jelly(g: Grid, phase: number): void {
  const squeeze = phase % 2;
  ellipse(g, 11, 9, 5 - squeeze, 3.5 + squeeze, 'b');
  rect(g, 5, 10 + squeeze, 17, 13, '.');
  for (let i = 0; i < 5; i++) {
    const x = 7 + 2 * i;
    line(g, x, 10 + squeeze, x + swing(phase + i), 17, 'a');
  }
  set(g, 13, 8, 'e');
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
