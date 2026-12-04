// Code-drawn border pieces (v3 Step 11) for the later borders: forest into
// the rocky hills, rainforest into the wetland, wetland up to the snowy peak.
// Colours from the biome palettes (config/biomes.ts).
import { paletteOf } from '@/config/biomes';
import { rect } from '../biomes/paint';
import type { Painter } from '../biomes/types';
import { darken, lighten, mix } from '../colour';

const forest = paletteOf('forest');
const rocky = paletteOf('rocky-hills');
const rain = paletteOf('rainforest');
const wet = paletteOf('wetland');
const snow = paletteOf('snowy-peak');

/** Leaf litter thinning into gravel: the forest's edge. */
export const litterToGravel: Painter = (ctx, width, height) => {
  rect(ctx, mix(forest.ground, rocky.ground, 0.5), 0, 0, width, height);
  for (let x = 1; x < width; x += 5) rect(ctx, darken(rocky.ground, 0.2), x, 6 + (x % 3), 2, 1);
  for (let x = 3; x < width; x += 7) rect(ctx, lighten(forest.ground, 0.2), x, 9, 2, 1);
};

/** A trail cairn of stacked stones where the trees end. */
export const trailCairn: Painter = (ctx, width, height) => {
  const stone = darken(rocky.ground, 0.15);
  [8, 6, 4].forEach((w, i) =>
    rect(
      ctx,
      i % 2 ? stone : lighten(stone, 0.15),
      Math.floor((width - w) / 2),
      height - (i + 1) * 4,
      w,
      4,
    ),
  );
};

/** Muddy boards as the forest floor turns to marsh. */
export const boardsInMud: Painter = (ctx, width, height) => {
  rect(ctx, mix(rain.ground, wet.ground, 0.5), 0, 0, width, height);
  for (let x = 0; x < width; x += 8) rect(ctx, darken(rain.accent, 0.35), x, 6, 6, 2);
};

/** A reed-thatched shelter on stilts at the marsh's edge. */
export const stiltHut: Painter = (ctx, width, height) => {
  const wood = darken(rain.accent, 0.3);
  rect(ctx, wood, 2, 8, 2, height - 8);
  rect(ctx, wood, width - 4, 8, 2, height - 8);
  rect(ctx, darken(wet.ground, 0.2), 0, 8, width, 3);
  for (let row = 0; row < 6; row++)
    rect(ctx, mix(wet.accent, '#d9a066', 0.8), row, 7 - row, width - row * 2, 1);
};

/** Frost creeping over the reeds' mud: the climb begins. */
export const frostToSnow: Painter = (ctx, width, height) => {
  rect(ctx, mix(wet.ground, snow.ground, 0.6), 0, 0, width, height);
  for (let x = 2; x < width; x += 6) rect(ctx, '#ffffff', x, 5 + (x % 4), 3, 1);
};

/** A trail post with a snow marker. */
export const snowPole: Painter = (ctx, width, height) => {
  rect(ctx, darken(snow.accent, 0.3), Math.floor(width / 2) - 1, 0, 2, height);
  for (let y = 1; y < height - 4; y += 6) rect(ctx, '#d95763', Math.floor(width / 2) - 1, y, 2, 3);
  rect(ctx, '#ffffff', 0, height - 3, width, 3);
};
