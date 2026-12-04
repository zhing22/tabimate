// The time-of-day tint from the player's own clock (v3 Step 11), worked out
// at most once a minute: the sky changes over hours, not frames. Each frame
// only compares numbers; a Date is made only when a minute has passed.
import { tintAt, type Tint } from './skyLook';

const MINUTE_MS = 60_000;

export function localSkyTint(nowMs: () => number = Date.now): () => Tint {
  let checkedMs = -Infinity;
  let tint: Tint = tintAt(12);
  return () => {
    const ms = nowMs();
    if (ms - checkedMs >= MINUTE_MS) {
      checkedMs = ms;
      const date = new Date(ms);
      tint = tintAt(date.getHours() + date.getMinutes() / 60);
    }
    return tint;
  };
}
