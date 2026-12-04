// The traveller's frames for an outfit (v3 Step 11): the body's walk frames
// (sprites/playerArt.ts), then the outfit's details, its hat over the top
// rows, then any achievement cosmetics, each on its layer; and the colours to
// paint them with. Pure: the sheet, the loading kit and the UI still all use it.
import { COSMETICS, type CosmeticId } from '@/config/cosmetics';
import type { OutfitId } from '@/config/outfits';
import { PLAYER_COLOURS, PLAYER_WALK_FRAMES } from '../sprites/playerArt';
import { COSMETIC_ART } from './cosmeticArt';
import { HAT_ROWS, OUTFIT_ART, type Pixel } from './outfitArt';

export interface TravellerFrames {
  /** The walk frames, each 24 rows of 16 keys ('.' clear). */
  readonly frames: readonly (readonly string[])[];
  readonly colours: Readonly<Record<string, string>>;
}

function put(rows: string[], [x, y, key]: Pixel) {
  const row = rows[y];
  if (row === undefined || x < 0 || x >= row.length) return;
  rows[y] = row.slice(0, x) + key + row.slice(x + 1);
}

/** One frame with the layers on: body, outfit details, hat, cosmetics (outfit, then hat). */
function dress(body: readonly string[], outfit: OutfitId, cosmetics: readonly CosmeticId[]) {
  const art = OUTFIT_ART[outfit];
  const rows = [...body];
  for (const p of art.details ?? []) put(rows, p);
  art.hat.forEach((row, y) => (rows[y] = row));
  const worn = COSMETICS.filter((c) => cosmetics.includes(c.id));
  for (const layer of ['outfit', 'hat'] as const)
    for (const c of worn)
      if (c.layer === layer) for (const p of COSMETIC_ART[c.id].pixels) put(rows, p);
  return rows;
}

export function composeTraveller(
  outfit: OutfitId,
  cosmetics: readonly CosmeticId[] = [],
): TravellerFrames {
  const colours: Record<string, string> = { ...PLAYER_COLOURS, ...OUTFIT_ART[outfit].colours };
  for (const c of COSMETICS)
    if (cosmetics.includes(c.id)) Object.assign(colours, COSMETIC_ART[c.id].colours);
  return { frames: PLAYER_WALK_FRAMES.map((frame) => dress(frame, outfit, cosmetics)), colours };
}

export { HAT_ROWS };
