// The day's weather in the live scene (v3 Step 11): drops, flakes or leaves
// falling in front of everything, only in the biomes it suits (by the biome
// mostly in view). None on most days, and none with reduced motion. One
// option object reused: no allocation per frame.
import type { DrawRectOpt, KAPLAYCtx } from 'kaplay';
import { NATIVE_HEIGHT } from '@/config/render';
import { WEATHER_PARTICLES, type WeatherDef } from '@/config/sky';
import { dominantBiome, type WorldState } from '../strip';
import { particleAt, weatherOfDay } from './skyLook';

/** A particle's size by weather: a streak of rain, a flake, a leaf. */
const SIZE: Readonly<Record<WeatherDef['id'], readonly [number, number]>> = {
  rain: [1, 4],
  snow: [1, 1],
  leaves: [2, 1],
};

export function createWeatherDrawer(k: KAPLAYCtx, date: string, reducedMotion: boolean) {
  const weather = reducedMotion ? null : weatherOfDay(date);
  if (!weather) return () => {};
  const at = { x: 0, y: 0 };
  const pos = k.vec2(0, 0);
  const [w, h] = SIZE[weather.id];
  const rect: DrawRectOpt = {
    pos,
    width: w,
    height: h,
    color: k.rgb(weather.colour),
    opacity: 0.75,
  };
  return (state: WorldState, width: number) => {
    if (!weather.biomes.includes(dominantBiome(state))) return;
    const t = k.time();
    for (let i = 0; i < WEATHER_PARTICLES; i++) {
      particleAt(i, t, weather, width, NATIVE_HEIGHT, at);
      pos.x = at.x;
      pos.y = at.y;
      k.drawRect(rect);
    }
  };
}
