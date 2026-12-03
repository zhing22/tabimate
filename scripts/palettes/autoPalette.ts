// A proposed palette from an animal's colours trait (v3 Step 10): base from
// its first colour, shadow and highlight derived the usual pixel-art way
// (paletteUtils deriveShades), the accent from its second colour (or, with a
// pattern and one colour, a darker shade for the markings), the standard
// outline, and eyes that show against the body; every colour snapped to the
// master palette. Pure.
import { AUTO_PALETTE, COLOUR_HEX } from '../../src/config/autoPalette.ts';
import type { HexColour } from '../../src/config/colour.ts';
import type { Palette } from '../../src/config/render.ts';
import type { Colour, Pattern } from '../../src/config/traits.ts';
import {
  contrastRatio,
  deriveShades,
  snapToPalette,
} from '../../src/scene/sprites/paletteUtils.ts';

export function proposePalette(
  colours: readonly Colour[],
  pattern: readonly Pattern[] | undefined,
  master: readonly HexColour[],
): Palette | null {
  const [first, second] = colours;
  if (!first) return null;
  const snap = (hex: HexColour) => snapToPalette(hex, master);
  const base = snap(COLOUR_HEX[first]);
  const { shadow, highlight } = deriveShades(base);
  const marked = pattern?.some((p) => p !== 'plain') ?? false;
  const accent = second ? COLOUR_HEX[second] : marked ? deriveShades(shadow).shadow : highlight;
  const eye =
    contrastRatio(base, AUTO_PALETTE.darkEye) < AUTO_PALETTE.eyeContrast
      ? AUTO_PALETTE.lightEye
      : AUTO_PALETTE.darkEye;
  return [AUTO_PALETTE.outline, base, snap(shadow), snap(highlight), snap(accent), eye];
}
