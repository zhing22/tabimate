// The sky's look (v3 Step 11), pure: the time-of-day tint for a local hour,
// the day's weather from its date, and where each weather particle is.
import { TIME_OF_DAY, WEATHER, type SkyStop, type WeatherDef } from '@/config/sky';
import { hashId } from '@/core/shard';
import { mix } from '../colour';

export interface Tint {
  readonly tint: SkyStop['tint'];
  readonly amount: number;
}

const wrap24 = (h: number) => ((h % 24) + 24) % 24;

/**
 * The tint at a local hour (0..24, fractional): the last stop reached, blending
 * into the next one (colour and amount) over the hour before it.
 */
export function tintAt(hour: number, stops: readonly SkyStop[] = TIME_OF_DAY): Tint {
  const h = wrap24(hour);
  const found = stops.findIndex((s) => s.hour > h);
  const next = found < 0 ? 0 : found;
  const now = stops[(next - 1 + stops.length) % stops.length]!;
  const coming = stops[next]!;
  const untilNext = wrap24(coming.hour - h);
  if (untilNext >= 1) return { tint: now.tint, amount: now.amount };
  const t = 1 - untilNext;
  return {
    tint: mix(now.tint, coming.tint, t),
    amount: now.amount + (coming.amount - now.amount) * t,
  };
}

/** The day's weather, or null on most days: the same for everyone (seeded by the date). */
export function weatherOfDay(
  date: string,
  weathers: readonly WeatherDef[] = WEATHER,
): WeatherDef | null {
  const roll = (hashId(`${date}/weather`) % 10_000) / 10_000;
  let at = 0;
  for (const w of weathers) {
    at += w.chance;
    if (roll < at) return w;
  }
  return null;
}

/** Particle i's place in a width x height view, timeS into the day (wrapping round it). */
export function particleAt(
  i: number,
  timeS: number,
  w: Pick<WeatherDef, 'fall' | 'drift'>,
  width: number,
  height: number,
  out: { x: number; y: number },
) {
  const wrap = (v: number, n: number) => ((v % n) + n) % n;
  out.x = Math.round(wrap(i * 61 + w.drift * timeS + (i % 7) * 13, width));
  out.y = Math.round(wrap(i * 37 + w.fall * timeS * (0.8 + (i % 5) * 0.1), height));
  return out;
}
