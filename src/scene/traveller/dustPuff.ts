// The dust puff when the traveller changes outfit at a gateway (v3 Step 11):
// a few soft specks spreading and rising from the feet, gone within
// TRAVELLER.puffMs. None with reduced motion. One puff at a time; drawing
// reuses one option object.
import type { DrawCircleOpt, KAPLAYCtx } from 'kaplay';
import { TRAVELLER } from '@/config/outfits';
import { GROUND_Y } from '@/config/render';

const DUST = '#c8b896';

/** Where speck i of n is, t (0..1) into the puff, relative to the feet. */
export function speck(i: number, n: number, t: number): { dx: number; dy: number; radius: number } {
  const side = (i / Math.max(1, n - 1)) * 2 - 1; // -1 .. 1, left to right
  return { dx: side * 10 * t, dy: -(4 + (i % 3) * 3) * t, radius: 1 + 2 * (1 - t) };
}

export function createDustPuff(k: KAPLAYCtx, reducedMotion: boolean) {
  let startedS = -Infinity;
  let worldX = 0;
  const pos = k.vec2(0, 0);
  const circle: DrawCircleOpt = { pos, radius: 1, color: k.rgb(DUST), opacity: 1 };
  return {
    start(x: number) {
      if (reducedMotion) return;
      startedS = k.time();
      worldX = x;
    },
    draw(cameraX: number) {
      const t = ((k.time() - startedS) * 1000) / TRAVELLER.puffMs;
      if (t < 0 || t >= 1) return;
      for (let i = 0; i < TRAVELLER.puffParticles; i++) {
        const s = speck(i, TRAVELLER.puffParticles, t);
        pos.x = Math.round(worldX + s.dx) - cameraX;
        pos.y = GROUND_Y - 2 + s.dy;
        circle.radius = s.radius;
        circle.opacity = 0.8 * (1 - t);
        k.drawCircle(circle);
      }
    },
  };
}
