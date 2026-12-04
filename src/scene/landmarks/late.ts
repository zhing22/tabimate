// Code-drawn landmark placeholders (v3 Step 11) for Rocky hills, Rainforest,
// Wetland and Snowy peak; colours from the biome palettes.
import { paletteOf } from '@/config/biomes';
import type { Painter } from '../biomes/types';
import { darken, lighten } from '../colour';
import { rect } from '../biomes/paint';

const rocky = paletteOf('rocky-hills');
const rain = paletteOf('rainforest');
const wet = paletteOf('wetland');
const snow = paletteOf('snowy-peak');
const rock = '#847e87';

export const stoneArch: Painter = (ctx, w, h) => {
  rect(ctx, darken(rock, 0.3), 0, 4, 6, h - 4);
  rect(ctx, darken(rock, 0.3), w - 6, 4, 6, h - 4);
  rect(ctx, darken(rock, 0.3), 0, 0, w, 6);
  rect(ctx, rock, 1, 1, w - 2, 4);
  rect(ctx, rock, 1, 5, 4, h - 5);
  rect(ctx, rock, w - 5, 5, 4, h - 5);
  rect(ctx, lighten(rock, 0.3), 2, 1, 6, 1);
};

export const eagleCrag: Painter = (ctx, w, h) => {
  for (let y = 0; y < h; y++) {
    const half = Math.floor((y / h) * (w / 2));
    rect(
      ctx,
      y % 7 === 0 ? darken(rocky.ground, 0.25) : rocky.ground,
      w / 2 - half,
      y,
      half * 2,
      1,
    );
  }
  rect(ctx, lighten(rocky.accent, 0.2), Math.floor(w / 2) - 2, 2, 4, 2);
};

export const hiddenWaterfall: Painter = (ctx, w, h) => {
  rect(ctx, darken(rain.ground, 0.3), 0, 0, w, h);
  rect(ctx, '#cbdbfc', Math.floor(w / 2) - 4, 0, 8, h - 4);
  for (let y = 2; y < h - 4; y += 4) rect(ctx, '#ffffff', Math.floor(w / 2) - 2, y, 2, 2);
  rect(ctx, '#639bff', 2, h - 5, w - 4, 5);
  rect(ctx, rain.ground, 0, 0, 5, h);
  rect(ctx, rain.ground, w - 5, 0, 5, h);
};

export const vineTemple: Painter = (ctx, w, h) => {
  const block = '#a29a8c';
  for (let step = 0; step < 4; step++) {
    const inset = step * 3;
    rect(ctx, darken(block, 0.2 + step * 0.05), inset, h - 6 - step * 6, w - inset * 2, 6);
  }
  rect(ctx, '#222034', Math.floor(w / 2) - 2, h - 6, 4, 6);
  for (let x = 2; x < w; x += 5) rect(ctx, rain.ground, x, h - 20 + (x % 3), 1, 8);
  rect(ctx, rain.accent, Math.floor(w / 2) - 1, h - 26, 2, 2);
};

export const heronBoardwalk: Painter = (ctx, w, h) => {
  const plank = darken(wet.ground, 0.1);
  rect(ctx, darken(plank, 0.4), 0, h - 4, w, 4);
  for (let x = 0; x < w; x += 4) rect(ctx, lighten(plank, 0.3), x, h - 4, 3, 2);
  for (let x = 2; x < w; x += 10) rect(ctx, darken(plank, 0.4), x, h - 10, 2, 6);
  rect(ctx, darken(plank, 0.4), 0, h - 10, w, 1);
};

export const baseCamp: Painter = (ctx, w, h) => {
  rect(ctx, darken(snow.accent, 0.2), 0, h - 2, w, 2);
  for (let row = 0; row < 12; row++) rect(ctx, '#d95763', 12 - row, h - 2 - row, row * 2, 1);
  rect(ctx, '#222034', 11, h - 6, 2, 4);
  rect(ctx, '#fbf236', w - 6, h - 16, 1, 14);
  rect(ctx, '#639bff', w - 5, h - 16, 5, 3);
};

export const summitCairn: Painter = (ctx, w, h) => {
  const stones = [12, 10, 8, 6, 4];
  stones.forEach((width, i) => {
    rect(ctx, darken(rock, 0.15 * (i % 2)), Math.floor((w - width) / 2), h - (i + 1) * 4, width, 4);
  });
  rect(ctx, '#d95763', Math.floor(w / 2), 0, 1, h - 20);
  rect(ctx, '#d95763', Math.floor(w / 2) + 1, 0, 5, 3);
  rect(ctx, snow.ground, Math.floor(w / 2) - 5, h - 21, 10, 1);
};
