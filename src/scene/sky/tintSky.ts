// The sky's colours with the time of day mixed in (v3 Step 11): the tint
// (skyLook.ts tintAt) applied to the biome's sky, top and bottom. Writes into
// scratch colours, so a frame allocates nothing; the tint's colour is parsed
// only when it changes.
import { hexToRgb } from '../sprites/paletteUtils';
import type { Rgb } from '../skyMix';
import type { Tint } from './skyLook';

export function createSkyTinter(tintNow: () => Tint) {
  const top: Rgb = { r: 0, g: 0, b: 0 };
  const bottom: Rgb = { r: 0, g: 0, b: 0 };
  const result = { top, bottom } as const;
  let hex = '';
  let rgb: readonly number[] = [0, 0, 0];
  const apply = (from: Rgb, out: Rgb, amount: number) => {
    out.r = Math.round(from.r + (rgb[0]! - from.r) * amount);
    out.g = Math.round(from.g + (rgb[1]! - from.g) * amount);
    out.b = Math.round(from.b + (rgb[2]! - from.b) * amount);
  };
  return (sky: { readonly top: Rgb; readonly bottom: Rgb }) => {
    const { tint, amount } = tintNow();
    if (tint !== hex) {
      hex = tint;
      rgb = hexToRgb(tint);
    }
    apply(sky.top, top, amount);
    apply(sky.bottom, bottom, amount);
    return result;
  };
}
