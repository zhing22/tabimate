// The time-of-day tint from the player's own clock (v3 Step 11), worked out
// at most once a minute: the sky changes over hours, not frames.
import { tintAt, type Tint } from './skyLook';

const MINUTE_MS = 60_000;

export function localSkyTint(now: () => Date = () => new Date()): () => Tint {
  let checkedMs = -Infinity;
  let tint: Tint = tintAt(12);
  return () => {
    const date = now();
    if (date.getTime() - checkedMs >= MINUTE_MS) {
      checkedMs = date.getTime();
      tint = tintAt(date.getHours() + date.getMinutes() / 60);
    }
    return tint;
  };
}
