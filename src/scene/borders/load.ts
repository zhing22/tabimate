import type { KAPLAYCtx } from 'kaplay';
import { makeCanvas } from '../sprites/canvasArt';
import { BORDERS, type BorderKey, type BorderPiece } from './registry';

/** A border piece painted once and registered with Kaplay. */
export interface BorderSprite {
  readonly sprite: string;
  readonly canvas: HTMLCanvasElement;
  readonly width: number;
  readonly height: number;
  /** The real art that replaces it, if it exists ("borders/town-grassland/gateway"). */
  readonly art: string;
}

export interface BorderSprites {
  readonly groundTile?: BorderSprite;
  readonly gateway?: BorderSprite;
}

function paint(k: KAPLAYCtx, name: string, piece: BorderPiece, art: string): BorderSprite {
  const { canvas, ctx } = makeCanvas(piece.width, piece.height);
  piece.source(ctx, piece.width, piece.height);
  k.loadSprite(name, canvas);
  return { sprite: name, canvas, width: piece.width, height: piece.height, art };
}

/** Paints every border's art once, at start-up. */
export function loadBorderArt(k: KAPLAYCtx): ReadonlyMap<BorderKey, BorderSprites> {
  const out = new Map<BorderKey, BorderSprites>();
  for (const [key, art] of Object.entries(BORDERS) as [BorderKey, (typeof BORDERS)[BorderKey]][]) {
    if (!art) continue;
    // "town>grassland" is borders/town-grassland/ (">" can't be in a file name).
    const dir = `borders/${key.replace('>', '-')}`;
    out.set(key, {
      ...(art.groundTile
        ? { groundTile: paint(k, `border/${key}/ground`, art.groundTile, `${dir}/ground`) }
        : {}),
      ...(art.gateway
        ? { gateway: paint(k, `border/${key}/gateway`, art.gateway, `${dir}/gateway`) }
        : {}),
    });
  }
  return out;
}
