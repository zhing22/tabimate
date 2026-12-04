// Code-drawn landmark placeholders (v3 Step 11) for Town, Grassland and
// Forest; colours from the biome palettes, so retuning a biome retunes them.
import { paletteOf } from '@/config/biomes';
import type { Painter } from '../biomes/types';
import { darken, lighten, mix } from '../colour';
import { rect } from '../biomes/paint';

const town = paletteOf('town');
const grass = paletteOf('grassland');
const forest = paletteOf('forest');
const stone = '#9badb7';
const water = '#639bff';
const outline = '#222034';

export const townFountain: Painter = (ctx, w, h) => {
  rect(ctx, outline, 1, h - 7, w - 2, 7);
  rect(ctx, stone, 2, h - 6, w - 4, 5);
  rect(ctx, water, 3, h - 6, w - 6, 2);
  rect(ctx, stone, Math.floor(w / 2) - 2, 4, 4, h - 10);
  rect(ctx, lighten(water, 0.4), Math.floor(w / 2) - 1, 0, 2, 5);
  rect(ctx, lighten(water, 0.2), Math.floor(w / 2) - 4, 2, 8, 1);
};

export const oldWindmill: Painter = (ctx, w, h) => {
  const body = mix(town.ground, '#ffffff', 0.5);
  rect(ctx, darken(body, 0.3), Math.floor(w / 2) - 7, 16, 14, h - 16);
  rect(ctx, body, Math.floor(w / 2) - 6, 17, 12, h - 17);
  rect(ctx, town.accent, Math.floor(w / 2) - 7, 12, 14, 5);
  const cx = Math.floor(w / 2);
  for (let i = -12; i <= 12; i++) {
    rect(ctx, darken(town.ground, 0.4), cx + i, 14 + i, 1, 1);
    rect(ctx, darken(town.ground, 0.4), cx + i, 14 - i, 1, 1);
  }
  rect(ctx, outline, cx - 2, h - 8, 4, 8);
};

export const hayMeadow: Painter = (ctx, _w, h) => {
  const hay = mix(grass.accent, town.ground, 0.4);
  for (const x of [0, 9, 18]) {
    rect(ctx, darken(hay, 0.3), x, h - 8, 8, 8);
    rect(ctx, hay, x + 1, h - 7, 6, 6);
    rect(ctx, lighten(hay, 0.3), x + 2, h - 6, 4, 1);
  }
  rect(ctx, darken(hay, 0.3), 5, h - 15, 8, 7);
  rect(ctx, hay, 6, h - 14, 6, 5);
};

export const lookoutTower: Painter = (ctx, w, h) => {
  const wood = darken(forest.accent, 0.1);
  rect(ctx, wood, 2, 10, 2, h - 10);
  rect(ctx, wood, w - 4, 10, 2, h - 10);
  for (let y = 16; y < h; y += 8) rect(ctx, darken(wood, 0.3), 2, y, w - 4, 1);
  rect(ctx, darken(wood, 0.2), 0, 6, w, 5);
  rect(ctx, town.accent, 1, 0, w - 2, 6);
};

export const rangerHut: Painter = (ctx, w, h) => {
  const log = forest.accent;
  rect(ctx, darken(log, 0.3), 1, h - 12, w - 2, 12);
  for (let y = h - 11; y < h; y += 2) rect(ctx, log, 2, y, w - 4, 1);
  for (let row = 0; row < 7; row++)
    rect(ctx, darken(forest.ground, 0.2), row, h - 13 - row, w - row * 2, 1);
  rect(ctx, outline, Math.floor(w / 2) - 2, h - 7, 4, 7);
  rect(ctx, lighten(grass.accent, 0.3), 3, h - 9, 3, 3);
};

export const greatOak: Painter = (ctx, w, h) => {
  const leaf = darken(forest.ground, 0.15);
  rect(ctx, darken(forest.accent, 0.3), Math.floor(w / 2) - 3, h - 18, 6, 18);
  rect(ctx, leaf, 2, 4, w - 4, h - 20);
  rect(ctx, leaf, 0, 10, w, h - 30);
  rect(ctx, lighten(leaf, 0.25), 5, 6, 8, 3);
  rect(ctx, darken(leaf, 0.25), 4, h - 20, w - 8, 3);
};
