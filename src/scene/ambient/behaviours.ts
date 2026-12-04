// How a background animal moves (v3 Step 11): a registry by behaviour, each
// writing where it is (relative to its slot), which cycle it plays and which
// way it faces, timeS into the day. Pure; writes into `out`, so a frame
// allocates nothing. With reduced motion, fliers and swimmers aren't shown and
// the rest stand still.
import { AMBIENT_TUNING, type AmbientBehaviour } from '@/config/ambient';

export interface Placement {
  dx: number;
  dy: number;
  /** The sheet's cycle to play, or null for its first frame. */
  anim: 'walk' | 'flap' | 'swim' | null;
  facesLeft: boolean;
  visible: boolean;
}

export const createPlacement = (): Placement => ({
  dx: 0,
  dy: 0,
  anim: null,
  facesLeft: false,
  visible: true,
});

type Behave = (timeS: number, phase: number, out: Placement) => void;

const { speed, roam, flyHeight } = AMBIENT_TUNING;

/** A back-and-forth around the slot: where it is, and which way it is going. */
function sway(timeS: number, phase: number, reach: number, pace: number, out: Placement) {
  const angle = (timeS * pace) / Math.max(1, reach) + phase * Math.PI * 2;
  out.dx = Math.round(Math.sin(angle) * reach);
  out.facesLeft = Math.cos(angle) < 0;
}

const BEHAVIOURS: Readonly<Record<AmbientBehaviour, Behave>> = {
  // Crosses the slot right to left and comes round again, bobbing.
  'fly-across': (timeS, phase, out) => {
    const span = AMBIENT_TUNING.slotPx;
    out.dx = Math.round(span / 2 - ((timeS * speed.fly + phase * span) % span));
    out.dy = -flyHeight + Math.round(Math.sin(timeS * 3 + phase * 6) * 2);
    out.anim = 'flap';
    out.facesLeft = true;
  },
  graze: (timeS, phase, out) => {
    sway(timeS, phase, roam.graze, speed.graze, out);
    out.anim = 'walk';
  },
  perch: (_timeS, phase, out) => {
    out.facesLeft = phase > 0.5;
  },
  swim: (timeS, phase, out) => {
    sway(timeS, phase, roam.swim, speed.swim, out);
    out.anim = 'swim';
  },
};

export function placeCreature(
  behaviour: AmbientBehaviour,
  timeS: number,
  phase: number,
  reducedMotion: boolean,
  out: Placement,
): Placement {
  out.dx = 0;
  out.dy = 0;
  out.anim = null;
  out.facesLeft = false;
  out.visible = true;
  if (reducedMotion) {
    out.visible = behaviour === 'perch' || behaviour === 'graze';
    out.facesLeft = phase > 0.5;
    return out;
  }
  BEHAVIOURS[behaviour](timeS, phase, out);
  return out;
}
