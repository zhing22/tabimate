// The sky's time of day and the day's weather (v3 Step 11). The tint follows
// the player's own local clock (dawn, day, dusk, night), blending over an hour
// into each; the weather is rare, chosen by the date so everyone sees the
// same, and only falls in the biomes it suits. Reduced motion: no weather.
import type { BiomeId } from './biomes';
import type { HexColour } from './colour';

export interface SkyStop {
  /** Local hour this look has fully arrived by (it blends in over the hour before). */
  readonly hour: number;
  /** Mixed into the sky's colours by `amount`; none for plain day. */
  readonly tint: HexColour;
  readonly amount: number;
}

/** In hour order; the day wraps from the last back to the first. */
export const TIME_OF_DAY: readonly SkyStop[] = [
  { hour: 6, tint: '#ff9e7a', amount: 0.3 }, // dawn
  { hour: 8, tint: '#ffffff', amount: 0 }, // day
  { hour: 18, tint: '#ff7a59', amount: 0.28 }, // dusk
  { hour: 20, tint: '#2b2a5a', amount: 0.45 }, // evening
  { hour: 22, tint: '#14183a', amount: 0.55 }, // night
];

export type WeatherId = 'rain' | 'snow' | 'leaves';

export interface WeatherDef {
  readonly id: WeatherId;
  /** The share of days that have it. */
  readonly chance: number;
  readonly biomes: readonly BiomeId[];
  readonly colour: HexColour;
  /** Native px per second: down, and across (negative: leftwards). */
  readonly fall: number;
  readonly drift: number;
}

export const WEATHER: readonly WeatherDef[] = [
  {
    id: 'rain',
    chance: 0.06,
    biomes: ['grassland', 'forest', 'rainforest', 'wetland'],
    colour: '#a8c8e8',
    fall: 140,
    drift: -20,
  },
  {
    id: 'snow',
    chance: 0.05,
    biomes: ['rocky-hills', 'snowy-peak'],
    colour: '#ffffff',
    fall: 22,
    drift: -8,
  },
  {
    id: 'leaves',
    chance: 0.04,
    biomes: ['town', 'grassland', 'forest'],
    colour: '#d9a066',
    fall: 16,
    drift: -14,
  },
];

/** How many drops, flakes or leaves fill the view. */
export const WEATHER_PARTICLES = 48;
