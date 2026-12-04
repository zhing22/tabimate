// Landmarks painted once and registered with Kaplay (v3 Step 11), each with
// the world x its score maps to and the art path that may replace it.
import type { KAPLAYCtx } from 'kaplay';
import { LANDMARKS, type LandmarkDef } from '@/config/landmarks';
import { distanceFor } from '@/core/journey';
import { makeCanvas } from '../sprites/canvasArt';
import { LANDMARK_ART } from './registry';

export interface LandmarkSprite {
  readonly def: LandmarkDef;
  readonly sprite: string;
  readonly canvas: HTMLCanvasElement;
  readonly width: number;
  readonly height: number;
  readonly worldX: number;
  /** "landmarks/<art>": the PNG that replaces the placeholder, when it exists. */
  readonly art: string;
}

/** Every landmark, in journey order. */
export function loadLandmarkArt(k: KAPLAYCtx): readonly LandmarkSprite[] {
  return LANDMARKS.map((def) => {
    const look = LANDMARK_ART[def.id];
    const { canvas, ctx } = makeCanvas(look.width, look.height);
    look.source(ctx, look.width, look.height);
    const sprite = `landmark/${def.id}`;
    k.loadSprite(sprite, canvas);
    return {
      def,
      sprite,
      canvas,
      width: look.width,
      height: look.height,
      worldX: distanceFor(def.score),
      art: `landmarks/${def.art}`,
    };
  });
}
